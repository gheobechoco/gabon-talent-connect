import { useState } from "react";
import { Check, Copy, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useTx } from "@/contexts/LanguageContext";
import { MobileMoneyBadge, paymentMethodLabel, type MobileMoneyId } from "@/components/payments/MobileMoney";
import { PAYMENT_RECEIVERS, PAYMENT_REVIEW_DELAY_EN, PAYMENT_REVIEW_DELAY_FR, COMPANY } from "@/data/company";
import { formatFCFA } from "@/data/pricing";
import { submitPaymentProof } from "@/lib/payments";

/**
 * Paiement par transfert : le client envoie le montant au numéro de PorteCV,
 * puis saisit l'identifiant de transaction reçu par SMS. L'équipe vérifie et valide.
 * Variante « invoice » (entreprises) : l'équipe envoie la facture pro forma et les coordonnées
 * de paiement par e-mail ; le client saisit ensuite la référence du virement ou du bon de commande.
 */
export const ManualPaymentPanel = ({
  orderId, amount, method, rejectedNote, onSubmitted, onLater,
}: {
  orderId: string;
  amount: number;
  method: MobileMoneyId | "invoice";
  /** Motif d'un refus précédent, à afficher pour que le client corrige */
  rejectedNote?: string | null;
  onSubmitted: () => void;
  onLater?: () => void;
}) => {
  const tx = useTx();
  const { toast } = useToast();
  const isInvoice = method === "invoice";
  const receiver = method === "invoice" ? undefined : PAYMENT_RECEIVERS[method];
  const [txId, setTxId] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState<"number" | "amount" | null>(null);

  const copy = async (value: string, what: "number" | "amount") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* presse-papiers indisponible : la valeur reste lisible à l'écran */
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitPaymentProof(orderId, txId);
      onSubmitted();
    } catch (err) {
      toast({
        title: tx("Identifiant non enregistré", "Reference not saved"),
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const referenceForm = (label: string, hint: string, placeholder: string) => (
    <form onSubmit={submit} className="min-w-0 flex-1 space-y-2">
      <Label htmlFor={`txid-${orderId}`} className="font-medium">{label}</Label>
      <p className="text-sm text-muted-foreground">{hint}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={`txid-${orderId}`}
          value={txId}
          onChange={(e) => setTxId(e.target.value.toUpperCase().replace(/\s+/g, ""))}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="h-11 font-mono sm:h-10"
          required
          minLength={6}
          maxLength={40}
        />
        <Button type="submit" className="max-sm:h-11" disabled={sending || txId.length < 6}>
          {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {tx("Envoyer", "Submit")}
        </Button>
      </div>
    </form>
  );

  if (isInvoice) {
    return (
      <div className="space-y-5">
        {rejectedNote && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
            <p className="font-medium">{tx("Paiement non trouvé", "Payment not found")}</p>
            <p className="mt-0.5 text-muted-foreground">{rejectedNote}</p>
          </div>
        )}
        <div className="flex gap-3 rounded-lg border p-4">
          <FileText className="mt-0.5 h-5 w-5 flex-none text-muted-foreground" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-medium">{tx("Paiement sur facture ou bon de commande", "Payment by invoice or purchase order")}</p>
            <p className="text-muted-foreground">
              {tx(
                `Nous vous envoyons la facture pro forma et nos coordonnées de paiement par e-mail ${PAYMENT_REVIEW_DELAY_FR}. Une fois le virement effectué, saisissez sa référence dans Facturation.`,
                `We email you the pro forma invoice and our payment details ${PAYMENT_REVIEW_DELAY_EN}. Once the transfer is made, enter its reference under Billing.`,
              )}
            </p>
            <p className="text-muted-foreground">
              {tx("Montant à régler (TTC) :", "Amount due (incl. VAT):")} <span className="font-semibold tabular-nums text-foreground">{formatFCFA(amount)}</span>
            </p>
            <p className="text-muted-foreground">
              {tx(`Pas reçu ? Écrivez à ${COMPANY.email}.`, `Nothing received? Write to ${COMPANY.email}.`)}
            </p>
          </div>
        </div>
        {referenceForm(
          tx("Référence du virement ou du bon de commande", "Transfer or purchase order reference"),
          tx("Lettres, chiffres, points, tirets ou barres obliques, sans espace.", "Letters, digits, dots, dashes or slashes, no spaces."),
          tx("Ex. BC-2026-0042", "e.g. PO-2026-0042"),
        )}
        <p className="text-xs text-muted-foreground">
          {tx(
            `Votre commande est activée après réception du virement. Vous recevez une notification.`,
            `Your order is activated once the transfer is received. You'll get a notification.`,
          )}
        </p>
        {onLater && (
          <Button type="button" variant="ghost" size="sm" onClick={onLater}>{tx("Je le ferai plus tard", "I'll do it later")}</Button>
        )}
      </div>
    );
  }

  if (!receiver) {
    return (
      <div className="rounded-lg border p-4 text-sm">
        {tx(`${paymentMethodLabel(method)} n'est pas encore disponible. Écrivez-nous au ${COMPANY.phoneDisplay}.`, `${paymentMethodLabel(method)} is not available yet. Contact us at ${COMPANY.phoneDisplay}.`)}
      </div>
    );
  }

  const CopyButton = ({ value, what, label }: { value: string; what: "number" | "amount"; label: string }) => (
    <Button type="button" variant="ghost" size="sm" className="h-8 px-2" onClick={() => copy(value, what)} aria-label={label}>
      {copied === what ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
    </Button>
  );

  return (
    <div className="space-y-5">
      {rejectedNote && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
          <p className="font-medium">{tx("Paiement non trouvé", "Payment not found")}</p>
          <p className="mt-0.5 text-muted-foreground">{rejectedNote}</p>
        </div>
      )}

      <ol className="space-y-4">
        <li className="flex gap-3">
          <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">1</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{tx(`Envoyez le montant par ${paymentMethodLabel(method)}`, `Send the amount with ${paymentMethodLabel(method)}`)}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{tx("Depuis votre application ou le menu de votre opérateur : « Transfert d'argent ».", "From your app or your operator's menu: “Money transfer”.")}</p>
            <dl className="mt-3 divide-y rounded-lg border">
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <dt className="text-sm text-muted-foreground">{tx("Numéro", "Number")}</dt>
                <dd className="flex items-center gap-2">
                  <MobileMoneyBadge id={method} className="h-6 w-6" />
                  <span className="font-semibold tabular-nums">{receiver.display}</span>
                  <CopyButton value={receiver.number} what="number" label={tx("Copier le numéro", "Copy number")} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <dt className="text-sm text-muted-foreground">{tx("Bénéficiaire", "Recipient")}</dt>
                <dd className="font-medium">{COMPANY.brand}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <dt className="text-sm text-muted-foreground">{tx("Montant exact (TTC)", "Exact amount (incl. VAT)")}</dt>
                <dd className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">{formatFCFA(amount)}</span>
                  <CopyButton value={String(amount)} what="amount" label={tx("Copier le montant", "Copy amount")} />
                </dd>
              </div>
            </dl>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">2</span>
          {referenceForm(
            tx("Saisissez l'identifiant de transaction", "Enter the transaction reference"),
            tx("Il figure dans le SMS de confirmation de votre opérateur (souvent « ID » ou « Réf. »).", "It is in your operator's confirmation SMS (often “ID” or “Ref.”)."),
            tx("Ex. MP240612.1530.A12345", "e.g. MP240612.1530.A12345"),
          )}
        </li>
      </ol>

      <p className="text-xs text-muted-foreground">
        {tx(
          `Votre commande est activée après vérification du transfert, ${PAYMENT_REVIEW_DELAY_FR}. Vous recevez une notification. Vous pouvez aussi saisir l'identifiant plus tard depuis Facturation.`,
          `Your order is activated once the transfer is checked, ${PAYMENT_REVIEW_DELAY_EN}. You'll get a notification. You can also enter the reference later from Billing.`,
        )}
      </p>
      {onLater && (
        <Button type="button" variant="ghost" size="sm" onClick={onLater}>{tx("Je le ferai plus tard", "I'll do it later")}</Button>
      )}
    </div>
  );
};

export default ManualPaymentPanel;
