/**
 * Paiement Mobile Money (Airtel Money et Mobicash) — Gabon, XAF.
 *
 * Le navigateur ne peut jamais marquer une commande comme payée : il crée la commande
 * (RPC create_order / create_order_from_cart, prix du catalogue serveur), puis appelle cette fonction.
 *
 *   POST { action: "initiate", order_id }  → envoie la demande de paiement sur le téléphone du client
 *   POST { action: "status",   order_id }  → interroge l'opérateur et met la commande à jour
 *   POST ?callback=airtel|mobicash          → notification de l'opérateur (on ne fait PAS confiance au
 *                                              contenu : on ré-interroge l'opérateur avant de valider)
 *
 * Secrets à définir (supabase secrets set …) :
 *   AIRTEL_CLIENT_ID, AIRTEL_CLIENT_SECRET, AIRTEL_API_URL (https://openapiuat.airtel.africa en test,
 *   https://openapi.airtel.africa en production)
 *   MOBICASH_API_URL, MOBICASH_API_KEY  (adaptateur générique, voir mobicash* plus bas : à ajuster au
 *   contrat signé avec Moov Africa Gabon Telecom)
 *   MOBILE_MONEY_SANDBOX=true  → aucun appel opérateur : le paiement est accepté ~10 s après l'envoi
 *   SITE_URL (pour les e-mails), SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (fournis par Supabase)
 */
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const env = (k: string) => Deno.env.get(k) ?? "";
const SANDBOX = env("MOBILE_MONEY_SANDBOX") === "true";

type ProviderStatus = "pending" | "paid" | "failed";
interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: string;
  payment_method: string;
  payment_phone: string | null;
  payment_reference: string | null;
  created_at: string;
}

/** 06/07 + 7 chiffres, sans indicatif */
const msisdn = (phone: string) => phone.replace(/\D/g, "").replace(/^241/, "");

// ─────────────── Airtel Money (Airtel Africa Open API) ───────────────
let airtelToken: { value: string; expires: number } | null = null;

async function airtelAuth(): Promise<string> {
  if (airtelToken && airtelToken.expires > Date.now()) return airtelToken.value;
  const res = await fetch(`${env("AIRTEL_API_URL")}/auth/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "*/*" },
    body: JSON.stringify({ client_id: env("AIRTEL_CLIENT_ID"), client_secret: env("AIRTEL_CLIENT_SECRET"), grant_type: "client_credentials" }),
  });
  if (!res.ok) throw new Error(`Airtel auth ${res.status}`);
  const data = await res.json();
  airtelToken = { value: data.access_token, expires: Date.now() + (Number(data.expires_in ?? 180) - 30) * 1000 };
  return airtelToken.value;
}

const airtelHeaders = async () => ({
  "Content-Type": "application/json",
  Accept: "*/*",
  "X-Country": "GA",
  "X-Currency": "XAF",
  Authorization: `Bearer ${await airtelAuth()}`,
});

async function airtelInitiate(order: Order): Promise<string> {
  // L'identifiant de transaction est choisi par le marchand : on reprend l'id de la commande (sans tirets, 25 car. max)
  const txId = order.id.replace(/-/g, "").slice(0, 25);
  const res = await fetch(`${env("AIRTEL_API_URL")}/merchant/v1/payments/`, {
    method: "POST",
    headers: await airtelHeaders(),
    body: JSON.stringify({
      reference: "PorteCV",
      subscriber: { country: "GA", currency: "XAF", msisdn: msisdn(order.payment_phone!) },
      transaction: { amount: order.total_amount, country: "GA", currency: "XAF", id: txId },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.status?.success === false) throw new Error(data?.status?.message || `Airtel ${res.status}`);
  return txId;
}

async function airtelStatus(ref: string): Promise<{ status: ProviderStatus; providerRef?: string }> {
  const res = await fetch(`${env("AIRTEL_API_URL")}/standard/v1/payments/${encodeURIComponent(ref)}`, { headers: await airtelHeaders() });
  const data = await res.json().catch(() => ({}));
  const s = data?.data?.transaction?.status;
  // TS = réussi, TF = échoué, TIP/TA = en cours
  if (s === "TS") return { status: "paid", providerRef: data?.data?.transaction?.airtel_money_id };
  if (s === "TF") return { status: "failed" };
  return { status: "pending" };
}

// ─────────────── Mobicash (adaptateur générique) ───────────────
// Contrat attendu (à adapter à l'API fournie par Moov Africa Gabon Telecom / l'agrégateur choisi) :
//   POST {MOBICASH_API_URL}/payments  { reference, amount, currency, msisdn, callback_url } → { id, status }
//   GET  {MOBICASH_API_URL}/payments/{id}                                                  → { status: SUCCESS | FAILED | PENDING }
const mobicashHeaders = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${env("MOBICASH_API_KEY")}` });

async function mobicashInitiate(order: Order): Promise<string> {
  const res = await fetch(`${env("MOBICASH_API_URL")}/payments`, {
    method: "POST",
    headers: mobicashHeaders(),
    body: JSON.stringify({
      reference: order.id,
      amount: order.total_amount,
      currency: "XAF",
      msisdn: msisdn(order.payment_phone!),
      callback_url: `${env("SUPABASE_URL")}/functions/v1/mobile-money?callback=mobicash`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !(data.id || data.transaction_id)) throw new Error(data?.message || `Mobicash ${res.status}`);
  return String(data.id ?? data.transaction_id);
}

async function mobicashStatus(ref: string): Promise<{ status: ProviderStatus; providerRef?: string }> {
  const res = await fetch(`${env("MOBICASH_API_URL")}/payments/${encodeURIComponent(ref)}`, { headers: mobicashHeaders() });
  const data = await res.json().catch(() => ({}));
  const s = String(data?.status ?? "").toUpperCase();
  if (["SUCCESS", "SUCCESSFUL", "PAID", "COMPLETED"].includes(s)) return { status: "paid", providerRef: ref };
  if (["FAILED", "CANCELLED", "REJECTED", "EXPIRED"].includes(s)) return { status: "failed" };
  return { status: "pending" };
}

// ─────────────── Routage ───────────────
async function initiate(order: Order): Promise<string> {
  if (SANDBOX) return `SANDBOX-${Date.now()}`;
  if (order.payment_method === "airtel_money") return airtelInitiate(order);
  if (order.payment_method === "mobicash") return mobicashInitiate(order);
  throw new Error("Moyen de paiement non pris en charge");
}

async function providerStatus(order: Order): Promise<{ status: ProviderStatus; providerRef?: string }> {
  const ref = order.payment_reference;
  if (!ref) return { status: "pending" };
  if (ref.startsWith("SANDBOX-")) {
    if (!SANDBOX) return { status: "failed" }; // une référence de test ne paie jamais en production
    return Date.now() - Number(ref.slice(8)) > 10_000 ? { status: "paid", providerRef: ref } : { status: "pending" };
  }
  if (order.payment_method === "airtel_money") return airtelStatus(ref);
  if (order.payment_method === "mobicash") return mobicashStatus(ref);
  return { status: "pending" };
}

async function settle(admin: SupabaseClient, order: Order): Promise<string> {
  if (order.status !== "pending") return order.status;
  const result = await providerStatus(order);
  if (result.status === "paid") {
    const { error } = await admin.rpc("mark_order_paid", { _order_id: order.id, _reference: result.providerRef ?? order.payment_reference });
    if (error) throw error;
    // E-mail de confirmation (non bloquant)
    admin.functions.invoke("notify", { body: { type: "payment_confirmed", order_id: order.id } }).catch(() => {});
    return "paid";
  }
  if (result.status === "failed") {
    await admin.rpc("mark_order_failed", { _order_id: order.id, _reference: order.payment_reference });
    return "failed";
  }
  return "pending";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
  const url = new URL(req.url);

  try {
    // ── Notification de l'opérateur ──
    const callback = url.searchParams.get("callback");
    if (callback) {
      const body = await req.json().catch(() => ({}));
      const ref = String(body?.transaction?.id ?? body?.id ?? body?.transaction_id ?? body?.reference ?? "");
      if (!ref) return json({ ok: false }, 400);
      const { data: orders } = await admin.from("orders").select("*").eq("payment_reference", ref).limit(1);
      const order = orders?.[0] as Order | undefined;
      if (order) await settle(admin, order); // ré-interroge l'opérateur : le contenu reçu n'est pas une preuve
      return json({ ok: true });
    }

    // ── Appels du navigateur : utilisateur connecté obligatoire ──
    const authHeader = req.headers.get("Authorization") ?? "";
    const { data: userData } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    const user = userData?.user;
    if (!user) return json({ error: "Connexion requise" }, 401);

    const { action, order_id } = await req.json();
    if (!order_id) return json({ error: "order_id manquant" }, 400);

    const { data: order, error } = await admin.from("orders").select("*").eq("id", order_id).single();
    if (error || !order || order.user_id !== user.id) return json({ error: "Commande introuvable" }, 404);

    if (action === "initiate") {
      if (order.status !== "pending") return json({ status: order.status });
      if (!order.payment_phone) return json({ error: "Numéro Mobile Money manquant" }, 400);
      if (order.total_amount <= 0) {
        await admin.rpc("mark_order_paid", { _order_id: order.id, _reference: "GRATUIT" });
        return json({ status: "paid" });
      }
      const reference = await initiate(order as Order);
      await admin.from("orders").update({ payment_reference: reference }).eq("id", order.id);
      return json({ status: "pending", reference, sandbox: SANDBOX });
    }

    if (action === "status") {
      return json({ status: await settle(admin, order as Order) });
    }

    return json({ error: "Action inconnue" }, 400);
  } catch (e) {
    console.error("mobile-money", e);
    return json({ error: e instanceof Error ? e.message : "Erreur de paiement" }, 502);
  }
});
