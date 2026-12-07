"""Live backend checks for portfolio persistence and server-side order pricing.

Run after `lovable auth-session --json --create-test-user` with VITE_SUPABASE_URL
and VITE_SUPABASE_PUBLISHABLE_KEY in the environment. Never reads `.env`.
"""
import json
import os
from pathlib import Path
import time
import unittest
import requests


class FinalizedBackendTests(unittest.TestCase):
    mode = os.environ.get("TEST_BACKEND_MODE", "student")

    @classmethod
    def setUpClass(cls):
        cls.url = os.environ["VITE_SUPABASE_URL"].rstrip("/")
        cls.key = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
        session = json.loads(Path(os.path.expanduser("~/.cache/lovable-auth/session.json")).read_text())["session"]
        cls.user_id = session["user"]["id"]
        cls.public_headers = {"apikey": cls.key, "Content-Type": "application/json"}
        cls.headers = {**cls.public_headers, "Authorization": "Bearer " + session["access_token"]}

    def request(self, method, path, **kwargs):
        response = requests.request(method, self.url + path, headers=self.headers, timeout=30, **kwargs)
        if response.status_code >= 400:
            self.fail(f"{method} {path}: {response.status_code} {response.text[:500]}")
        return response

    def test_student_portfolio_content_persists_and_publication_controls_access(self):
        if self.mode != "student":
            self.skipTest("student mode only")
        student_rows = self.request("GET", f"/rest/v1/students?user_id=eq.{self.user_id}&select=id").json()
        self.assertEqual(len(student_rows), 1)
        student_id = student_rows[0]["id"]
        payload = {
            "student_id": student_id,
            "title": "Test de persistance",
            "summary": "Brouillon de contrôle",
            "status": "draft",
            "is_public": False,
            "type": "premium",
            "content": {
                "portecvType": "premium",
                "hero": {"name": "TEST PERSISTENCE", "title": "Contrôle qualité"},
                "documents": [],
            },
        }
        created = self.request("POST", "/rest/v1/portecv", json=payload, headers={**self.headers, "Prefer": "return=representation"}).json()
        portecv_id = created[0]["id"]
        try:
            saved = self.request("GET", f"/rest/v1/portecv?id=eq.{portecv_id}&select=id,type,content,is_public").json()
            self.assertEqual(saved[0]["type"], "premium")
            self.assertEqual(saved[0]["content"]["hero"]["name"], "TEST PERSISTENCE")
            anonymous = requests.get(
                self.url + f"/rest/v1/portecv?id=eq.{portecv_id}&select=id",
                headers=self.public_headers,
                timeout=30,
            )
            self.assertEqual(anonymous.status_code, 200)
            self.assertEqual(anonymous.json(), [])
            self.request("PATCH", f"/rest/v1/portecv?id=eq.{portecv_id}", json={"is_public": True, "status": "published"})
            public = requests.get(
                self.url + f"/rest/v1/portecv?id=eq.{portecv_id}&select=id,content",
                headers=self.public_headers,
                timeout=30,
            )
            self.assertEqual(public.status_code, 200)
            self.assertEqual(public.json()[0]["content"]["hero"]["title"], "Contrôle qualité")
        finally:
            self.request("DELETE", f"/rest/v1/portecv?id=eq.{portecv_id}")

    def test_recruiter_order_uses_catalog_price_not_browser_price(self):
        if self.mode != "recruiter":
            self.skipTest("recruiter mode only")
        cart = self.request("POST", "/rest/v1/cart_items", json={
            "user_id": self.user_id,
            "item_type": "cv_pack",
            "item_name": "Pack 20 CV",
            "unit_price": 1,
            "quantity": 1,
            "code": "pack_cv_20",
        }, headers={**self.headers, "Prefer": "return=representation"}).json()
        self.assertEqual(len(cart), 1)
        order_id = None
        try:
            order = self.request("POST", "/rest/v1/rpc/create_order_from_cart", json={
                "_payment_method": "airtel_money",
                "_phone": "06123456",
            }).json()
            order_id = order
            rows = self.request("GET", f"/rest/v1/orders?id=eq.{order_id}&select=total_amount,status,order_items(unit_price,code)").json()
            self.assertEqual(rows[0]["total_amount"], 82600)
            self.assertEqual(rows[0]["order_items"][0]["unit_price"], 70000)
            self.assertEqual(rows[0]["order_items"][0]["code"], "pack_cv_20")
            remaining_cart = self.request("GET", "/rest/v1/cart_items?select=id").json()
            self.assertEqual(remaining_cart, [])
            credits = self.request("POST", "/rest/v1/rpc/my_credits", json={}).json()
            self.assertEqual(credits[0]["cv_total"], 0)
            unlocked = self.request("POST", "/rest/v1/rpc/unlock_cv", json={"_profile_key": "profil-test"}).json()
            self.assertFalse(unlocked)
            reference = "AGENT" + str(int(time.time()))[-10:]
            proof = self.request("POST", "/rest/v1/rpc/submit_payment_proof", json={
                "_order_id": order_id,
                "_transaction_id": reference,
            }).json()
            self.assertEqual(proof, "submitted")
        finally:
            if order_id:
                self.request("POST", "/rest/v1/rpc/cancel_my_order", json={"_order_id": order_id})


if __name__ == "__main__":
    unittest.main()
