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

/** Le client déclare l'identifiant de transaction reçu par SMS après son transfert */
export async function submitPaymentProof(orderId: string, transactionId: string): Promise<void> {
  const { error } = await db.rpc("submit_payment_proof", { _order_id: orderId, _transaction_id: transactionId });
  if (error) throw new Error(error.message);
}

/** Code du catalogue serveur (table price_catalog) */
export type CatalogCode =
  | "annonce_premium" | "annonces_illimitees"
  | "pack_cv_20" | "pack_cv_50" | "pack_cv_100"
  | "cv_unitaire_medium" | "cv_unitaire_premium";

export const cvPackCode = (cvCount: number): CatalogCode =>
  cvCount >= 100 ? "pack_cv_100" : cvCount >= 50 ? "pack_cv_50" : "pack_cv_20";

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
