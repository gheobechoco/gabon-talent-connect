/**
 * Paiement Mobile Money côté navigateur.
 * 1. La commande est créée par la base (RPC) aux prix du catalogue serveur : le navigateur n'envoie que des codes.
 * 2. La fonction serveur « mobile-money » envoie la demande de paiement sur le téléphone du client.
 * 3. On interroge le statut jusqu'à la confirmation de l'opérateur.
 */
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

/**
 * « manual » : transfert vers le numéro de PorteCV + identifiant de transaction, vérifié par l'équipe
 * (voir supabase/migrations/20261206090000_manual_payments.sql).
 * « api » : demande de paiement envoyée par l'opérateur (fonction serveur mobile-money), une fois
 * le contrat marchand signé et les secrets configurés.
 */
export const PAYMENT_MODE: "manual" | "api" = "manual";

/**
 * Paiement en ligne par lien PVit (Airtel Money, Moov Money) : le bouton « Payer » envoie le client
 * sur la page de paiement PVit, puis il revient sur /paiement/retour. Fonction serveur : supabase/functions/pvit.
 * Activé par VITE_PVIT_ENABLED=true (variables Vercel) une fois les secrets PVit configurés.
 * Sinon, ou si PVit ne répond pas, le transfert vérifié par l'équipe reste disponible.
 */
export const PVIT_ENABLED = import.meta.env.VITE_PVIT_ENABLED === "true";
const PVIT_LAST_ORDER = "portecv_pvit_order";

/** Demande un lien PVit pour la commande et y envoie le client. Lève une erreur lisible sinon. */
export async function startPvitPayment(orderId: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke("pvit", { body: { action: "link", order_id: orderId } });
  if (error || !data?.url) throw new Error(data?.error || "Le paiement en ligne est indisponible pour le moment.");
  try { localStorage.setItem(PVIT_LAST_ORDER, orderId); } catch { /* navigation privée */ }
  window.location.assign(data.url as string);
}

/** Commande payée via PVit la plus récente (pour la page de retour) */
export const lastPvitOrder = (): string | null => {
  try { return localStorage.getItem(PVIT_LAST_ORDER); } catch { return null; }
};

/** Demande au serveur de vérifier le paiement auprès de PVit */
export async function checkPvitStatus(orderId: string): Promise<PaymentStatus> {
  const { data, error } = await supabase.functions.invoke("pvit", { body: { action: "status", order_id: orderId } });
  if (error) return "pending";
  return (data?.status as PaymentStatus) ?? "pending";
}

/**
 * Le client déclare l'identifiant de transaction reçu par SMS après son transfert
 * (ou, pour un paiement sur facture, la référence du virement ou du bon de commande).
 */
export async function submitPaymentProof(orderId: string, transactionId: string): Promise<void> {
  const { error } = await db.rpc("submit_payment_proof", { _order_id: orderId, _transaction_id: transactionId });
  if (error) throw new Error(error.message);
}

/**
 * Codes du catalogue serveur encore en vente (table price_catalog, migration 20261207090000_market_fit.sql).
 * Les anciens codes pack_cv_20/50/100 et cv_unitaire_* sont désactivés : create_order les refuse.
 */
export type CatalogCode =
  | "annonce_premium" | "annonces_illimitees"
  | "pack_certifie_5" | "pack_certifie_20";

/** Pack de profils certifiés correspondant à un nombre de profils (5 ou 20) */
export const cvPackCode = (profileCount: number): CatalogCode =>
  profileCount >= 20 ? "pack_certifie_20" : "pack_certifie_5";

/**
 * Article de panier qui n'est plus vendu (ancien pack CV ou CV à l'unité) : la commande serait refusée.
 * Le serveur déduit le code depuis le type et le nom quand `code` est vide (catalog_code_for).
 */
export const isRetiredCartItem = (item: { item_type: string; item_name: string; code?: string | null }) => {
  if (item.code) return !["annonce_premium", "annonces_illimitees", "pack_certifie_5", "pack_certifie_20"].includes(item.code);
  if (item.item_type === "cv" || item.item_type.startsWith("cv_medium") || item.item_type.startsWith("cv_premium")) return true;
  return item.item_type.startsWith("cv_pack") && !/certifi/i.test(item.item_name);
};

/** Moyen de paiement : mobile money (transfert vérifié) ou facture / bon de commande (virement, entreprises) */
export type PaymentMethodId = "airtel_money" | "mobicash" | "invoice";

export async function createOrder(codes: CatalogCode[], method: string, phone: string): Promise<string> {
  const { data, error } = await db.rpc("create_order", {
    _codes: codes,
    _quantities: codes.map(() => 1),
    _payment_method: method,
    _phone: phone,
  });
  if (error) throw error;
  return data as string;
}

export async function createOrderFromCart(method: string, phone: string): Promise<string> {
  const { data, error } = await db.rpc("create_order_from_cart", { _payment_method: method, _phone: phone });
  if (error) throw error;
  return data as string;
}

export async function startPayment(orderId: string): Promise<{ status: PaymentStatus; sandbox?: boolean }> {
  const { data, error } = await supabase.functions.invoke("mobile-money", { body: { action: "initiate", order_id: orderId } });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function checkPayment(orderId: string): Promise<PaymentStatus> {
  const { data, error } = await supabase.functions.invoke("mobile-money", { body: { action: "status", order_id: orderId } });
  if (error) throw error;
  return (data?.status ?? "pending") as PaymentStatus;
}

/**
 * Attend la confirmation de l'opérateur (le client valide avec son code secret sur son téléphone).
 * Renvoie « pending » si rien n'est confirmé avant `timeoutMs` : la commande reste visible dans Facturation.
 */
export async function waitForPayment(
  orderId: string,
  { timeoutMs = 180_000, intervalMs = 5_000, signal }: { timeoutMs?: number; intervalMs?: number; signal?: AbortSignal } = {},
): Promise<PaymentStatus> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end && !signal?.aborted) {
    await new Promise((r) => setTimeout(r, intervalMs));
    try {
      const status = await checkPayment(orderId);
      if (status !== "pending") return status;
    } catch {
      /* erreur réseau passagère : on réessaie */
    }
  }
  return "pending";
}
