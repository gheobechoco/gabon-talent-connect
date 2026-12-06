/**
 * /facturation : forfait actuel, historique des commandes, factures imprimables,
 * moyens de paiement (mobile money, ou facture / bon de commande payé par virement : vérifiés par l'équipe, voir lib/payments).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FileText, Loader2, Receipt, RefreshCw, ShoppingCart, Smartphone, Wallet, X } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AVAILABLE_MOBILE_MONEY, MobileMoneyBadge, paymentMethodLabel, type MobileMoneyId } from "@/components/payments/MobileMoney";
import { ManualPaymentPanel } from "@/components/payments/ManualPaymentPanel";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COMPANY, PAYMENT_RECEIVERS } from "@/data/company";
import { formatFCFA } from "@/data/pricing";
import { db, isMissingSchema } from "@/lib/db";
import { useTx } from "@/contexts/LanguageContext";
import { checkPayment, PAYMENT_MODE } from "@/lib/payments";

interface Credits { cv_total: number; cv_used: number; job_total: number; job_used: number; unlimited_jobs: boolean }

interface OrderItem { item_name: string; item_type: string; quantity: number | null; unit_price: number }
interface Order { id: string; created_at: string; total_amount: number; currency: string | null; status: string | null; payment_method: string | null; payment_proof?: string | null; review_note?: string | null; order_items: OrderItem[] }

const STATUS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  paid: { label: "Payée", variant: "default" },
  pending: { label: "En attente", variant: "secondary" },
  cancelled: { label: "Annulée", variant: "outline" },
  failed: { label: "Échouée", variant: "destructive" },
};

/** Libellé du statut : une commande en attente avec référence saisie est « en vérification » */
const statusOf = (o: Order) =>
  o.status === "pending" && o.payment_proof ? { label: "En vérification", variant: "secondary" as const } : STATUS[o.status || "pending"] ?? { label: o.status ?? "—", variant: "secondary" as const };

/** Bloc « émetteur » de la facture, sans aucune donnée inventée */
const sellerBlock = () => {
  const lines = [
    COMPANY.legalName ? `${COMPANY.legalName}${COMPANY.legalForm ? ` (${COMPANY.legalForm})` : ""}` : COMPANY.brand,
    `${COMPANY.city}, ${COMPANY.country}`,
    COMPANY.rccm ? `RCCM : ${COMPANY.rccm}` : null,
    COMPANY.nif ? `NIF : ${COMPANY.nif}` : null,
    `${COMPANY.email} · ${COMPANY.phoneDisplay}`,
  ].filter(Boolean) as string[];
  return lines.map(escapeHtml).join("<br>");
};

const invoiceNumber = (o: Order) => `PCV-${new Date(o.created_at).getFullYear()}-${o.id.slice(0, 8).toUpperCase()}`;

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** Ouvre une facture imprimable (Imprimer → Enregistrer en PDF). */
const openInvoice = (o: Order, customer: { name: string; email: string; phone?: string | null }) => {
  const ht = o.order_items.reduce((s, i) => s + i.unit_price * (i.quantity ?? 1), 0) || Math.round(o.total_amount / 1.18);
  const tva = o.total_amount - ht;
  const rows = o.order_items.map((i) => `<tr><td>${escapeHtml(i.item_name)}</td><td class="r">${i.quantity ?? 1}</td><td class="r">${formatFCFA(i.unit_price)}</td><td class="r">${formatFCFA(i.unit_price * (i.quantity ?? 1))}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${invoiceNumber(o)}</title>
<style>body{font-family:Inter,Arial,sans-serif;color:#0f172a;max-width:760px;margin:40px auto;padding:0 24px}h1{font-size:28px;margin:0}
.top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px}.logo{font-weight:800;font-size:22px}.logo span{color:#2563eb}
table{width:100%;border-collapse:collapse;margin-top:24px}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:14px}.r{text-align:right}
.tot td{border:none}.tot .b{font-weight:700;font-size:16px}.muted{color:#64748b;font-size:13px}.box{background:#f8fafc;border-radius:10px;padding:16px;margin-top:24px}
@media print{button{display:none}}</style></head><body>
<div class="top"><div><div class="logo">Porte<span>CV</span></div><p class="muted">${sellerBlock()}</p></div>
<div style="text-align:right"><h1>Facture</h1><p class="muted">N° ${invoiceNumber(o)}<br>Date : ${new Date(o.created_at).toLocaleDateString("fr-FR")}<br>Statut : ${statusOf(o).label}</p></div></div>
<p><strong>Facturé à</strong><br>${escapeHtml(customer.name)}<br>${escapeHtml(customer.email)}${customer.phone ? `<br>${escapeHtml(customer.phone)}` : ""}</p>
<table><thead><tr><th>Désignation</th><th class="r">Qté</th><th class="r">Prix unitaire HT</th><th class="r">Total HT</th></tr></thead><tbody>${rows}</tbody>
<tbody class="tot"><tr><td colspan="3" class="r">Total HT</td><td class="r">${formatFCFA(ht)}</td></tr><tr><td colspan="3" class="r">TVA 18 %</td><td class="r">${formatFCFA(tva)}</td></tr>
<tr><td colspan="3" class="r b">Total TTC</td><td class="r b">${formatFCFA(o.total_amount)}</td></tr></tbody></table>
<div class="box"><strong>Paiement :</strong> ${escapeHtml(paymentMethodLabel(o.payment_method))}${o.payment_proof ? ` · réf. ${escapeHtml(o.payment_proof)}` : ""}<br><span class="muted">Montants en francs CFA (XAF).</span></div>
<p style="margin-top:32px"><button onclick="window.print()">Imprimer / Enregistrer en PDF</button></p></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(html);
  w.document.close();
  return true;
};

const Facturation = () => {
  const { user, profile, primaryRole } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [payOrder, setPayOrder] = useState<Order | null>(null);
  const tx = useTx();

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.from("orders").select("*, order_items(item_name, item_type, quantity, unit_price)").eq("user_id", user.id).order("created_at", { ascending: false });
    if (error) toast({ title: "Impossible de charger vos commandes", description: error.message, variant: "destructive" });
    setOrders((data as Order[]) || []);
    // Crédits calculés par la base (achats payés moins consommations)
    const { data: cr } = await db.rpc("my_credits");
    setCredits((Array.isArray(cr) ? cr[0] : cr) ?? null);
  }, [user, toast]);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const paid = (orders || []).filter((o) => o.status === "paid");
    const items = paid.flatMap((o) => o.order_items);
    return {
      totalPaid: paid.reduce((s, o) => s + o.total_amount, 0),
      pending: (orders || []).filter((o) => o.status === "pending").length,
      cvCredits: items.filter((i) => i.item_type.startsWith("cv_pack")).reduce((s, i) => s + (parseInt(i.item_name.replace(/\D/g, ""), 10) || 0) * (i.quantity ?? 1), 0),
      premiumJobs: items.filter((i) => i.item_type.startsWith("job_posting")).reduce((s, i) => s + (i.quantity ?? 1), 0),
      unlimited: items.some((i) => /illimit/i.test(i.item_name)),
    };
  }, [orders]);

  const cancel = async (id: string) => {
    let { error } = await db.rpc("cancel_my_order", { _order_id: id });
    if (error && isMissingSchema(error)) ({ error } = await supabase.from("orders").update({ status: "cancelled" }).eq("id", id).eq("status", "pending"));
    if (error) return toast({ title: "Annulation impossible", description: error.message, variant: "destructive" });
    toast({ title: "Commande annulée" });
    load();
  };

  const verify = async (id: string) => {
    setChecking(id);
    try {
      const status = await checkPayment(id);
      toast({ title: status === "paid" ? "Paiement confirmé" : status === "failed" ? "Paiement refusé par l'opérateur" : "Toujours en attente de validation" });
      load();
    } catch (e) {
      toast({ title: "Vérification impossible", description: e instanceof Error ? e.message : undefined, variant: "destructive" });
    } finally {
      setChecking(null);
    }
  };

  const customer = { name: [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || user?.email || "", email: user?.email || "", phone: profile?.phone };

  if (primaryRole === "student") {
    return (
      <PageShell app noindex docTitle="Facturation" narrow eyebrow="Mon compte" title="Facturation" subtitle="Votre PorteCV est gratuit : vous n'avez rien à payer.">
        <Button asChild><Link to="/student/dashboard">Retour au tableau de bord</Link></Button>
      </PageShell>
    );
  }

  return (
    <PageShell app noindex docTitle="Facturation" eyebrow="Mon compte" title="Facturation" subtitle="Vos achats, vos factures et vos moyens de paiement."
      actions={<><Button asChild><Link to={`/tarifs?pour=${primaryRole === "school" ? "ecoles" : "recruteurs"}`}><ArrowUpRight className="mr-2 h-4 w-4" />{primaryRole === "school" ? "Voir le forfait école" : tx("Acheter des annonces ou des profils", "Buy listings or profiles")}</Link></Button>{primaryRole === "recruiter" && <Button asChild variant="outline"><Link to="/checkout"><ShoppingCart className="mr-2 h-4 w-4" />Mon panier</Link></Button>}</>}
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Offre actuelle</p><p className="mt-1 text-lg font-bold">{primaryRole === "school" ? "École partenaire" : stats.unlimited ? "Annonces illimitées" : stats.premiumJobs ? "Premium à l'acte" : "Basic (gratuit)"}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Annonces Premium restantes</p><p className="mt-1 text-2xl font-bold">{(credits?.unlimited_jobs ?? stats.unlimited) ? "∞" : credits ? Math.max(0, credits.job_total - credits.job_used) : stats.premiumJobs}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">{tx("Profils à ouvrir (crédits)", "Profiles left to open (credits)")}</p><p className="mt-1 text-2xl font-bold">{credits ? `${Math.max(0, credits.cv_total - credits.cv_used)} / ${credits.cv_total}` : stats.cvCredits}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total payé</p><p className="mt-1 text-2xl font-bold">{formatFCFA(stats.totalPaid)}</p></CardContent></Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Commandes et factures</CardTitle><CardDescription>Achats ponctuels, sans abonnement ni renouvellement automatique.</CardDescription></CardHeader>
        <CardContent className="p-0">
          {orders === null ? (
            <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : orders.length === 0 ? (
            <div className="px-6 pb-8 text-center">
              <Wallet className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 font-semibold">Aucune commande pour le moment</p>
              <p className="text-sm text-muted-foreground">Vos factures apparaîtront ici après votre premier paiement.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>N° facture</TableHead><TableHead>Détail</TableHead><TableHead>Paiement</TableHead><TableHead className="text-right">Montant TTC</TableHead><TableHead>Statut</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="whitespace-nowrap">{new Date(o.created_at).toLocaleDateString("fr-FR")}</TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">{invoiceNumber(o)}</TableCell>
                      <TableCell className="min-w-[180px] text-sm">{o.order_items.map((i) => `${i.item_name}${(i.quantity ?? 1) > 1 ? ` ×${i.quantity}` : ""}`).join(", ") || "—"}</TableCell>
                      <TableCell className="whitespace-nowrap text-sm">{paymentMethodLabel(o.payment_method)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-medium">{formatFCFA(o.total_amount)}</TableCell>
                      <TableCell><Badge variant={statusOf(o).variant}>{statusOf(o).label}</Badge>{o.status === "pending" && !o.payment_proof && o.review_note && <p className="mt-1 max-w-[180px] text-xs text-destructive">{o.review_note}</p>}</TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <Button variant="ghost" size="sm" onClick={() => { if (!openInvoice(o, customer)) toast({ title: "Fenêtre bloquée", description: "Autorisez les fenêtres pop-up pour afficher la facture.", variant: "destructive" }); }}><FileText className="mr-1 h-4 w-4" />Facture</Button>
                        {o.status === "pending" && PAYMENT_MODE === "manual" && !o.payment_proof && (
                          <Button variant="outline" size="sm" asChild><Link to={`/paiement/${o.id}`}>{o.payment_method === "invoice" ? <><FileText className="mr-1 h-4 w-4" />{tx("Référence", "Reference")}</> : <><Smartphone className="mr-1 h-4 w-4" />Payer</>}</Link></Button>
                        )}
                        {o.status === "pending" && PAYMENT_MODE === "api" && (
                          <Button variant="ghost" size="sm" disabled={checking === o.id} onClick={() => verify(o.id)}>{checking === o.id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1 h-4 w-4" />}Vérifier</Button>
                        )}
                        {o.status === "pending" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="sm"><X className="mr-1 h-4 w-4" />Annuler</Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Annuler cette commande ?</AlertDialogTitle><AlertDialogDescription>La commande {invoiceNumber(o)} de {formatFCFA(o.total_amount)} sera annulée. Aucun montant ne sera prélevé.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Garder</AlertDialogCancel><AlertDialogAction onClick={() => cancel(o.id)}>Annuler la commande</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><CardTitle className="flex items-center gap-2"><Smartphone className="h-5 w-5" />Moyens de paiement</CardTitle><CardDescription>{tx("Paiement par mobile money, sans carte bancaire, ou sur facture pour les entreprises. Moov Money sera bientôt disponible.", "Payment by mobile money, no bank card, or by invoice for companies. Moov Money coming soon.")}</CardDescription></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {AVAILABLE_MOBILE_MONEY.map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-lg border p-4">
              <MobileMoneyBadge id={m.id} className="h-10 w-10" />
              <div><p className="font-semibold">{m.name}</p><p className="text-sm text-muted-foreground">Transfert au <span className="font-medium tabular-nums text-foreground">{PAYMENT_RECEIVERS[m.id]?.display}</span>, vérifié sous 24 h ouvrées</p></div>
            </div>
          ))}
          <div className="flex items-center gap-4 rounded-lg border p-4">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-md border bg-muted"><FileText className="h-5 w-5 text-muted-foreground" aria-hidden /></span>
            <div><p className="font-semibold">{tx("Facture ou bon de commande", "Invoice or purchase order")}</p><p className="text-sm text-muted-foreground">{tx("Facture pro forma envoyée par e-mail, paiement par virement. À choisir au moment de payer le panier.", "Pro forma invoice sent by email, payment by bank transfer. Choose it when paying your cart.")}</p></div>
          </div>
          <p className="text-sm text-muted-foreground sm:col-span-2">Une question sur une facture ? <Link to="/contact" className="text-primary hover:underline">Contactez-nous</Link>. <Link to="/cgv" className="text-primary hover:underline">Conditions de vente</Link>.</p>
        </CardContent>
      </Card>

      <Dialog open={!!payOrder} onOpenChange={(open) => { if (!open) setPayOrder(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payer la commande {payOrder ? invoiceNumber(payOrder) : ""}</DialogTitle>
            <DialogDescription>{payOrder?.payment_method === "invoice" ? tx("Saisissez la référence de votre virement ou de votre bon de commande.", "Enter the reference of your transfer or purchase order.") : "Envoyez le transfert puis saisissez sa référence."}</DialogDescription>
          </DialogHeader>
          {payOrder && (
            <ManualPaymentPanel
              orderId={payOrder.id}
              amount={payOrder.total_amount}
              method={payOrder.payment_method === "invoice" ? "invoice" : ((AVAILABLE_MOBILE_MONEY.some((m) => m.id === payOrder.payment_method) ? payOrder.payment_method : AVAILABLE_MOBILE_MONEY[0]?.id ?? "airtel_money") as MobileMoneyId)}
              rejectedNote={payOrder.review_note}
              onSubmitted={() => { setPayOrder(null); toast({ title: "Paiement envoyé pour vérification", description: "Vous recevrez une notification dès la validation." }); load(); }}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default Facturation;
