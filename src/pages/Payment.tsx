/**
 * /paiement/:orderId : page de paiement d'une commande.
 * Une adresse stable qu'on peut envoyer au client (e-mail de facture pro forma, WhatsApp, Facturation) :
 * récapitulatif HT / TVA / TTC, instructions de transfert Airtel Money ou de virement, saisie de la référence.
 * Seul le propriétaire de la commande la voit (politique RLS sur orders).
 */
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Clock, FileText, Loader2, XCircle } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useTx } from "@/contexts/LanguageContext";
import { useSeo } from "@/lib/seo";
import { formatFCFA } from "@/data/pricing";
import { ManualPaymentPanel } from "@/components/payments/ManualPaymentPanel";
import { AVAILABLE_MOBILE_MONEY, paymentMethodLabel, type MobileMoneyId } from "@/components/payments/MobileMoney";
import { PAYMENT_REVIEW_DELAY_EN, PAYMENT_REVIEW_DELAY_FR } from "@/data/company";

interface OrderItem { item_name: string; quantity: number | null; unit_price: number }
interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: string | null;
  payment_method: string | null;
  payment_proof?: string | null;
  review_note?: string | null;
  order_items: OrderItem[];
}

const orderNumber = (o: Order) => `PCV-${new Date(o.created_at).getFullYear()}-${o.id.slice(0, 8).toUpperCase()}`;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const Payment = () => {
  const { orderId = "" } = useParams();
  const tx = useTx();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [error, setError] = useState(false);

  useSeo({ title: tx("Paiement de la commande", "Order payment"), noindex: true });

  const load = useCallback(async () => {
    if (!UUID_RE.test(orderId)) { setOrder(null); return; }
    setError(false);
    const { data, error: e } = await supabase
      .from("orders")
      .select("*, order_items(item_name, quantity, unit_price)")
      .eq("id", orderId)
      .maybeSingle();
    if (e) { setError(true); setOrder(null); return; }
    setOrder((data as unknown as Order) ?? null);
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  const ht = order ? order.order_items.reduce((s, i) => s + i.unit_price * (i.quantity ?? 1), 0) || Math.round(order.total_amount / 1.18) : 0;
  const tva = order ? order.total_amount - ht : 0;
  const method: MobileMoneyId | "invoice" = order?.payment_method === "invoice"
    ? "invoice"
    : (AVAILABLE_MOBILE_MONEY.some((m) => m.id === order?.payment_method) ? order?.payment_method as MobileMoneyId : AVAILABLE_MOBILE_MONEY[0]?.id ?? "airtel_money");

  const pendingWithProof = order?.status === "pending" && !!order.payment_proof;
  const toPay = order?.status === "pending" && !order.payment_proof;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="container mx-auto w-full max-w-xl flex-1 px-4 py-8">
        {order === undefined ? (
          <div className="flex justify-center py-16" role="status"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} /></div>
        ) : order === null ? (
          <div className="py-12 text-center">
            <h1 className="text-xl font-semibold">{error ? tx("La commande n'a pas pu être chargée", "The order could not be loaded") : tx("Commande introuvable", "Order not found")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error
                ? tx("Vérifiez votre connexion puis réessayez.", "Check your connection and try again.")
                : tx("Ce lien ne correspond à aucune commande de votre compte. Connectez-vous avec le compte qui a passé la commande.", "This link doesn't match any order on your account. Sign in with the account that placed the order.")}
            </p>
            <div className="mt-5 flex justify-center gap-2">
              {error && <Button size="sm" onClick={load}>{tx("Réessayer", "Try again")}</Button>}
              <Button size="sm" variant="outline" asChild><Link to="/facturation">{tx("Mes commandes", "My orders")}</Link></Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{tx("Commande", "Order")} <span className="font-mono">{orderNumber(order)}</span></p>
            <h1 className="mt-1 text-2xl font-semibold">
              {order.status === "paid" ? tx("Commande payée", "Order paid")
                : pendingWithProof ? tx("Paiement en vérification", "Payment under review")
                : order.status === "cancelled" ? tx("Commande annulée", "Order cancelled")
                : tx("Payer la commande", "Pay for the order")}
            </h1>

            <Card className="mt-5">
              <CardContent className="p-5">
                <ul className="divide-y text-sm">
                  {order.order_items.map((i, k) => (
                    <li key={k} className="flex justify-between gap-3 py-2">
                      <span>{i.item_name}{(i.quantity ?? 1) > 1 ? ` × ${i.quantity}` : ""}</span>
                      <span className="tabular-nums">{formatFCFA(i.unit_price * (i.quantity ?? 1))}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
                  <div className="flex justify-between"><dt className="text-muted-foreground">{tx("Total HT", "Subtotal (excl. VAT)")}</dt><dd className="tabular-nums">{formatFCFA(ht)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">{tx("TVA 18 %", "VAT 18%")}</dt><dd className="tabular-nums">{formatFCFA(tva)}</dd></div>
                  <div className="flex justify-between text-base font-semibold"><dt>{tx("Total TTC", "Total (incl. VAT)")}</dt><dd className="tabular-nums">{formatFCFA(order.total_amount)}</dd></div>
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">{tx("Moyen de paiement", "Payment method")} : {paymentMethodLabel(order.payment_method)}</p>
              </CardContent>
            </Card>

            <div className="mt-5">
              {order.status === "paid" ? (
                <div className="rounded-lg border p-5 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden />
                  <p className="mt-2 font-medium">{tx("Paiement validé : votre commande est active.", "Payment confirmed: your order is active.")}</p>
                  <Button size="sm" className="mt-4" asChild><Link to="/facturation"><FileText className="mr-1.5 h-4 w-4" />{tx("Voir la facture", "See the invoice")}</Link></Button>
                </div>
              ) : pendingWithProof ? (
                <div className="rounded-lg border p-5 text-center">
                  <Clock className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
                  <p className="mt-2 font-medium">{tx(`Référence reçue : ${order.payment_proof}`, `Reference received: ${order.payment_proof}`)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tx(`Nous vérifions votre paiement ${PAYMENT_REVIEW_DELAY_FR}. Vous recevrez une notification.`, `We're checking your payment ${PAYMENT_REVIEW_DELAY_EN}. You'll get a notification.`)}</p>
                </div>
              ) : toPay ? (
                <Card><CardContent className="p-5">
                  <ManualPaymentPanel
                    orderId={order.id}
                    amount={order.total_amount}
                    method={method}
                    rejectedNote={order.review_note}
                    onSubmitted={load}
                  />
                </CardContent></Card>
              ) : (
                <div className="rounded-lg border p-5 text-center">
                  <XCircle className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
                  <p className="mt-2 font-medium">{tx("Cette commande n'attend plus de paiement.", "This order is no longer awaiting payment.")}</p>
                  <Button size="sm" variant="outline" className="mt-4" asChild><Link to="/tarifs">{tx("Voir les offres", "See the offers")}</Link></Button>
                </div>
              )}
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              <Link to="/cgv" className="underline underline-offset-2 hover:text-foreground">{tx("Conditions générales de vente", "Terms of sale")}</Link>
              {" · "}
              <Link to="/facturation" className="underline underline-offset-2 hover:text-foreground">{tx("Toutes mes commandes", "All my orders")}</Link>
            </p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Payment;
