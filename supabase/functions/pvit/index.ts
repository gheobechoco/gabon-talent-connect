/**
 * Paiement par lien PVit (Airtel Money, Moov Money) — https://docs.mypvit.pro
 *
 * Le navigateur ne marque jamais une commande comme payée. Il demande un lien, le client paie sur la
 * page PVit, puis PVit nous notifie. On ne fait pas confiance à la notification (elle n'est pas signée) :
 * on ré-interroge l'API « statut » de PVit avant de valider la commande.
 *
 *   POST { action: "link",   order_id }  (utilisateur connecté) → { url } : page de paiement PVit
 *   POST { action: "status", order_id }  (utilisateur connecté) → { status: pending | paid | failed }
 *   POST /pvit/callback (ou ?callback=pvit) (PVit)                → accusé de réception exigé par PVit
 *
 * Secrets à définir (supabase secrets set …), tous fournis par l'espace marchand PVit :
 *   PVIT_ACCOUNT_CODE          code du compte d'opération (ACC_xxx)
 *   PVIT_LINK_URL_CODE         code URL de l'API « lien de paiement »
 *   PVIT_STATUS_URL_CODE       code URL de l'API « statut d'une transaction »
 *   PVIT_SECRET_URL_CODE       code URL de l'API « génération de la clé secrète »
 *   PVIT_SECRET_PASSWORD       mot de passe de rotation de la clé (menu APIs de l'espace marchand)
 *   PVIT_CALLBACK_URL_CODE     code de l'URL de callback enregistrée :
 *                              https://<projet>.supabase.co/functions/v1/pvit/callback
 *   PVIT_SUCCESS_URL_CODE      code de l'URL de retour en cas de succès : https://<site>/paiement/retour
 *   PVIT_FAILED_URL_CODE       code de l'URL de retour en cas d'échec :  https://<site>/paiement/echec
 *   PVIT_OWNER_CHARGE          MERCHANT (défaut : le client paie exactement le prix affiché) ou CUSTOMER
 *   PVIT_OPERATOR_OWNER_CHARGE facultatif : MERCHANT ou CUSTOMER
 *   PVIT_API_URL               facultatif, défaut https://api.mypvit.pro
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (fournis par Supabase)
 */
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const env = (k: string) => Deno.env.get(k) ?? "";
const API = () => (env("PVIT_API_URL") || "https://api.mypvit.pro").replace(/\/$/, "");

const REQUIRED = [
  "PVIT_ACCOUNT_CODE", "PVIT_LINK_URL_CODE", "PVIT_STATUS_URL_CODE", "PVIT_SECRET_URL_CODE",
  "PVIT_SECRET_PASSWORD", "PVIT_CALLBACK_URL_CODE", "PVIT_SUCCESS_URL_CODE", "PVIT_FAILED_URL_CODE",
];
const configured = () => REQUIRED.every((k) => env(k));

interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: string;
  payment_phone: string | null;
  payment_reference: string | null;
}

// ─────────── Clé secrète : temporaire (expires_in, en secondes), renouvelée côté serveur ───────────
let secret: { value: string; expires: number } | null = null;

async function getSecret(force = false): Promise<string> {
  if (!force && secret && secret.expires > Date.now()) return secret.value;
  const body = new URLSearchParams({ operationAccountCode: env("PVIT_ACCOUNT_CODE"), password: env("PVIT_SECRET_PASSWORD") });
  const res = await fetch(`${API()}/v2/${env("PVIT_SECRET_URL_CODE")}/renew-secret`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.secret) throw new Error(`PVit renew-secret ${res.status}`);
  secret = { value: String(data.secret), expires: Date.now() + (Number(data.expires_in ?? 3600) - 60) * 1000 };
  return secret.value;
}

/** Appel authentifié ; une seule nouvelle tentative avec une clé neuve si PVit répond 401 */
async function pvitFetch(url: string, init: RequestInit): Promise<Response> {
  const call = async (force: boolean) =>
    fetch(url, { ...init, headers: { ...(init.headers ?? {}), "X-Secret": await getSecret(force) } });
  const res = await call(false);
  return res.status === 401 ? call(true) : res;
}

/** Référence marchand : alphanumérique, 20 caractères au plus, unique à chaque tentative */
const newReference = (orderId: string) =>
  `PCV${orderId.replace(/-/g, "").slice(0, 11)}${Date.now().toString(36).slice(-6)}`.toUpperCase().slice(0, 20);

async function createLink(order: Order): Promise<{ url: string; reference: string }> {
  const reference = newReference(order.id);
  const body: Record<string, unknown> = {
    amount: order.total_amount,
    reference,
    service: "WEB",
    callback_url_code: env("PVIT_CALLBACK_URL_CODE"),
    merchant_operation_account_code: env("PVIT_ACCOUNT_CODE"),
    transaction_type: "PAYMENT",
    owner_charge: env("PVIT_OWNER_CHARGE") || "MERCHANT",
    free_info: `PorteCV ${order.id.slice(0, 8)}`,
    failed_redirection_url_code: env("PVIT_FAILED_URL_CODE"),
    success_redirection_url_code: env("PVIT_SUCCESS_URL_CODE"),
  };
  if (env("PVIT_OPERATOR_OWNER_CHARGE")) body.operator_owner_charge = env("PVIT_OPERATOR_OWNER_CHARGE");
  if (order.payment_phone) body.customer_account_number = order.payment_phone.replace(/\D/g, "").replace(/^241/, "");

  const res = await pvitFetch(`${API()}/${env("PVIT_LINK_URL_CODE")}/link`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Callback-MediaType": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) throw new Error(data?.message || `PVit link ${res.status}`);
  return { url: String(data.url), reference };
}

type Verdict = { status: "pending" | "paid" | "failed"; transactionId?: string };

/** Statut auprès de PVit (transactionId PVit, ou notre référence marchand à défaut) */
async function checkStatus(order: Order, transactionId: string): Promise<Verdict> {
  const q = new URLSearchParams({ transactionId, accountOperationCode: env("PVIT_ACCOUNT_CODE"), transactionOperation: "PAYMENT" });
  const res = await pvitFetch(`${API()}/${env("PVIT_STATUS_URL_CODE")}/status?${q}`, { method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { status: "pending" };
  const s = String(data?.status ?? "").toUpperCase();
  const sameOrder = !data?.merchant_reference_id || data.merchant_reference_id === order.payment_reference;
  if (s === "SUCCESS" && sameOrder && Number(data?.amount ?? 0) >= order.total_amount) return { status: "paid", transactionId };
  if (s === "FAILED" && sameOrder) return { status: "failed" };
  return { status: "pending" }; // PENDING, AMBIGUOUS ou réponse incohérente : on ne valide rien
}

async function settle(admin: SupabaseClient, order: Order, transactionId: string): Promise<string> {
  if (order.status !== "pending") return order.status;
  const v = await checkStatus(order, transactionId);
  if (v.status === "paid") {
    const { error } = await admin.rpc("mark_order_paid", { _order_id: order.id, _reference: v.transactionId ?? order.payment_reference });
    if (error) throw error;
    admin.functions.invoke("notify", { body: { type: "payment_confirmed", order_id: order.id } }).catch(() => {});
    return "paid";
  }
  if (v.status === "failed") {
    await admin.rpc("mark_order_failed", { _order_id: order.id, _reference: order.payment_reference });
    return "failed";
  }
  return "pending";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
  const url = new URL(req.url);

  // ── Notification de PVit ──
  if (url.searchParams.get("callback") === "pvit" || url.pathname.replace(/\/$/, "").endsWith("/callback")) {
    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const transactionId = String(body?.transactionId ?? "");
    const ref = String(body?.merchantReferenceId ?? "");
    try {
      if (transactionId && ref && configured()) {
        const { data } = await admin.from("orders").select("*").eq("payment_reference", ref).limit(1);
        const order = data?.[0] as Order | undefined;
        if (order) await settle(admin, order, transactionId);
      }
    } catch (e) {
      console.error("pvit callback", e);
    }
    // Accusé de réception exigé par PVit : écho dynamique de transactionId et du code reçus
    return json({ transactionId: body?.transactionId ?? null, responseCode: body?.code ?? null });
  }

  try {
    if (!configured()) return json({ error: "Paiement PVit non configuré", code: "not_configured" }, 503);

    const { data: userData } = await admin.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
    const user = userData?.user;
    if (!user) return json({ error: "Connexion requise" }, 401);

    const { action, order_id } = await req.json();
    if (!order_id) return json({ error: "order_id manquant" }, 400);
    const { data: order, error } = await admin.from("orders").select("*").eq("id", order_id).maybeSingle();
    if (error || !order || order.user_id !== user.id) return json({ error: "Commande introuvable" }, 404);

    if (action === "link") {
      if (order.status !== "pending") return json({ status: order.status });
      const { url: payUrl, reference } = await createLink(order as Order);
      const { error: upErr } = await admin.from("orders").update({ payment_reference: reference, payment_provider: "pvit" }).eq("id", order.id);
      if (upErr) await admin.from("orders").update({ payment_reference: reference }).eq("id", order.id); // colonne pas encore migrée
      return json({ url: payUrl });
    }

    if (action === "status") {
      if (order.status !== "pending" || !order.payment_reference) return json({ status: order.status });
      return json({ status: await settle(admin, order as Order, order.payment_reference) });
    }

    return json({ error: "Action inconnue" }, 400);
  } catch (e) {
    console.error("pvit", e);
    return json({ error: "Le service de paiement ne répond pas. Réessayez dans un instant." }, 502);
  }
});
