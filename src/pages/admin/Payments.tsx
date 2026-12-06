/**
 * /admin/paiements : l'équipe PorteCV valide les transferts Mobile Money et les virements (commandes sur facture) reçus.
 * Procédure : ouvrir l'historique du téléphone de réception (077 65 76 35), retrouver le transfert
 * par sa référence et son montant, puis « Valider » (la commande s'active) ou « Refuser ».
 * Accès contrôlé côté base (is_platform_admin) : un non-admin voit une liste vide.
 */
import { useCallback, useEffect, useState } from "react";
import { SITE_URL } from "@/lib/seo";
import { Check, Loader2, Mail, RefreshCw, X } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";
import { formatFCFA } from "@/data/pricing";
import { paymentMethodLabel } from "@/components/payments/MobileMoney";
import { COMPANY, PAYMENT_RECEIVERS } from "@/data/company";

interface Row {
  order_id: string; created_at: string; total_amount: number; payment_method: string | null; payment_phone: string | null;
  payment_proof: string | null; proof_submitted_at: string | null; review_note: string | null;
  buyer_email: string | null; buyer_name: string | null; company_name: string | null; items: string | null;
}

/** Numéro de commande, identique à celui des factures (Facturation) */
const orderNumber = (r: Row) => `PCV-${new Date(r.created_at).getFullYear()}-${r.order_id.slice(0, 8).toUpperCase()}`;

/**
 * Brouillon d'e-mail « facture pro forma » pour une commande payée sur facture ou bon de commande.
 * Les coordonnées bancaires ne sont pas pré-remplies : l'équipe les ajoute (aucune donnée inventée).
 */
const proformaMailto = (r: Row) => {
  const subject = `Facture pro forma ${orderNumber(r)} – ${COMPANY.brand}`;
  const body = [
    `Bonjour${r.buyer_name ? ` ${r.buyer_name}` : ""},`,
    "",
    `Merci pour votre commande ${orderNumber(r)} sur ${COMPANY.brand}${r.company_name ? ` (${r.company_name})` : ""}.`,
    `Articles : ${r.items ?? "—"}`,
    `Montant à régler : ${formatFCFA(r.total_amount)} TTC (TVA 18 % incluse).`,
    "",
    "Coordonnées de paiement : ",
    "",
    `Une fois le virement effectué, saisissez sa référence (ou celle de votre bon de commande) sur la page de paiement de la commande : ${SITE_URL}/paiement/${r.order_id}. La commande est activée à réception du paiement.`,
    "",
    `L'équipe ${COMPANY.brand}`,
    `${COMPANY.email} · ${COMPANY.phoneDisplay}`,
  ].join("\n");
  return `mailto:${encodeURIComponent(r.buyer_email ?? "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

const date = (d: string | null) => (d ? new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—");

const Payments = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.rpc("pending_manual_payments");
    if (error) {
      toast({
        title: "Chargement impossible",
        description: isMissingSchema(error) ? "Appliquez la migration 20261206090000_manual_payments.sql." : error.message,
        variant: "destructive",
      });
      setRows([]);
      return;
    }
    setRows((data as Row[]) ?? []);
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const review = async (r: Row, approve: boolean) => {
    setBusy(r.order_id);
    const { error } = await db.rpc("review_manual_payment", { _order_id: r.order_id, _approve: approve, _note: notes[r.order_id] || null });
    setBusy(null);
    if (error) return toast({ title: "Action impossible", description: error.message, variant: "destructive" });
    toast({ title: approve ? "Paiement validé : commande active" : "Paiement refusé : le client est prévenu" });
    load();
  };

  const toReview = (rows ?? []).filter((r) => r.payment_proof);
  const waiting = (rows ?? []).filter((r) => !r.payment_proof);
  const receivers = Object.values(PAYMENT_RECEIVERS).map((r) => r?.display).join(", ");

  return (
    <PageShell
      app
      noindex
      title="Paiements à vérifier"
      subtitle={`Retrouvez chaque transfert sur le téléphone de réception (${receivers}) avant de valider : même référence, même montant.`}
      actions={<Button variant="outline" size="sm" onClick={load}><RefreshCw className="mr-1.5 h-4 w-4" />Actualiser</Button>}
    >
      {rows === null ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-base font-semibold">Référence saisie par le client <span className="font-normal text-muted-foreground tabular-nums">· {toReview.length}</span></h2>
            {toReview.length === 0 ? (
              <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">Aucun paiement à vérifier.</p>
            ) : (
              <ul className="divide-y rounded-lg border bg-card">
                {toReview.map((r) => (
                  <li key={r.order_id} className="grid gap-3 p-4 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div className="min-w-0 space-y-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-semibold tabular-nums">{formatFCFA(r.total_amount)}</span>
                        <Badge variant="secondary">{paymentMethodLabel(r.payment_method)}</Badge>
                        <span className="font-mono text-sm">{r.payment_proof}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {r.payment_method === "invoice" ? "Virement ou bon de commande" : <>Depuis le <span className="tabular-nums">{r.payment_phone ?? "—"}</span></>} · {r.buyer_name ?? r.buyer_email ?? "—"}{r.company_name ? ` · ${r.company_name}` : ""} · saisi le {date(r.proof_submitted_at)}
                      </p>
                      <p className="truncate text-sm">{r.items ?? "—"}</p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <Input
                        value={notes[r.order_id] ?? ""}
                        onChange={(e) => setNotes((n) => ({ ...n, [r.order_id]: e.target.value }))}
                        placeholder="Motif si refus"
                        className="h-9 sm:w-48"
                        aria-label="Motif du refus"
                      />
                      <Button size="sm" variant="outline" disabled={busy === r.order_id} onClick={() => review(r, false)}><X className="mr-1 h-4 w-4" />Refuser</Button>
                      <Button size="sm" disabled={busy === r.order_id} onClick={() => review(r, true)}>
                        {busy === r.order_id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}Valider
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-1 text-base font-semibold">Commandes sans référence <span className="font-normal text-muted-foreground tabular-nums">· {waiting.length}</span></h2>
            <p className="mb-3 text-sm text-muted-foreground">Le client n'a pas encore saisi l'identifiant de son transfert. Rien à faire, sauf le relancer. Commandes « Facture / virement » : envoyer la facture pro forma sous 24 h ouvrées.</p>
            {waiting.length > 0 && (
              <ul className="divide-y rounded-lg border bg-card text-sm">
                {waiting.map((r) => (
                  <li key={r.order_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <span><span className="font-medium tabular-nums">{formatFCFA(r.total_amount)}</span> · {paymentMethodLabel(r.payment_method)} · {r.buyer_email ?? "—"}{r.company_name ? ` · ${r.company_name}` : ""}</span>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      {date(r.created_at)}{r.review_note ? ` · refusé : ${r.review_note}` : ""}
                      {r.payment_method === "invoice" && r.buyer_email && (
                        <Button asChild size="sm" variant="outline"><a href={proformaMailto(r)}><Mail className="mr-1 h-4 w-4" />Envoyer la facture pro forma</a></Button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </PageShell>
  );
};

export default Payments;
