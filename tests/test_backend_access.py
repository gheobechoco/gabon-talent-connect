"""Live access checks. Run after `lovable auth-session --json --self`."""
import json
import os
from pathlib import Path
import unittest
import requests

class BackendAccessTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        config = dict(line.split('=', 1) for line in Path('.env').read_text().splitlines() if '=' in line and not line.startswith('#'))
        cls.url = config['VITE_SUPABASE_URL'].strip('"\'')
        cls.key = config['VITE_SUPABASE_PUBLISHABLE_KEY'].strip('"\'')
        session = json.loads(Path(os.path.expanduser('~/.cache/lovable-auth/session.json')).read_text())['session']
        cls.user_id = session['user']['id']
        cls.public_headers = {'apikey': cls.key, 'Content-Type': 'application/json'}
        cls.headers = {**cls.public_headers, 'Authorization': 'Bearer ' + session['access_token']}

    def test_anonymous_cannot_execute_team_functions(self):
        for function, payload in [('my_team_members', {}), ('accept_team_invitations', {}), ('is_team_admin', {'_company_id': None, '_school_id': None}), ('update_team_member', {'_user_id': self.user_id, '_member_role': 'admin'})]:
            with self.subTest(function=function):
                response = requests.post(self.url + '/rest/v1/rpc/' + function, headers=self.public_headers, json=payload, timeout=20)
                self.assertIn(response.status_code, (401, 403))

    def test_anonymous_cannot_read_private_settings(self):
        for table in ('team_invitations', 'account_deletion_requests'):
            with self.subTest(table=table):
                response = requests.get(self.url + '/rest/v1/' + table, headers=self.public_headers, timeout=20)
                self.assertIn(response.status_code, (401, 403))

    def test_preferences_persist_for_current_user(self):
        endpoint = self.url + '/rest/v1/profiles?id=eq.' + self.user_id
        original = requests.get(endpoint + '&select=notification_preferences', headers=self.headers, timeout=20)
        self.assertEqual(original.status_code, 200)
        self.assertEqual(len(original.json()), 1)
        before = original.json()[0]['notification_preferences']
        prefs = {**before, '_connection_check': {'email': False, 'app': True}}
        try:
            saved = requests.patch(endpoint, headers=self.headers, json={'notification_preferences': prefs}, timeout=20)
            self.assertEqual(saved.status_code, 204)
            actual = requests.get(endpoint + '&select=notification_preferences', headers=self.headers, timeout=20)
            self.assertEqual(actual.json()[0]['notification_preferences'], prefs)
        finally:
            restored = requests.patch(endpoint, headers=self.headers, json={'notification_preferences': before}, timeout=20)
            self.assertEqual(restored.status_code, 204)

    def test_private_profile_of_another_user_is_hidden(self):
        other = '5f4ab2c7-6681-425f-951e-eb21d5d4f025'
        self.assertNotEqual(self.user_id, other)
        response = requests.get(self.url + '/rest/v1/profiles?id=eq.' + other + '&select=id', headers=self.headers, timeout=20)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

if __name__ == '__main__':
    unittest.main()
