import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, FileText, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import {
  AVAILABLE_MOBILE_MONEY,
  MobileMoneyBadge,
  MobileMoneyId,
  isValidMobileMoneyNumber,
  normalizeGabonPhone,
} from "@/components/payments/MobileMoney";
import { PAYMENT_MODE } from "@/lib/payments";
import { cn } from "@/lib/utils";

interface PaymentMethodsProps {
  onPaymentSelect: (method: string, phoneNumber?: string) => void;
  isProcessing: boolean;
  totalAmount: number;
  /** Propose aussi « Facture ou bon de commande » (entreprises, paiement par virement, sans téléphone) */
  allowInvoice?: boolean;
}

/**
 * Choix du moyen de paiement (mobile money local, ou facture / bon de commande pour les entreprises)
 * et du numéro qui paie. En mode « manual », l'étape suivante affiche les instructions
 * (ManualPaymentPanel, y compris sa variante « invoice »).
 */
const PaymentMethods = ({ onPaymentSelect, isProcessing, totalAmount, allowInvoice = false }: PaymentMethodsProps) => {
  const tx = useTx();
  const methods = AVAILABLE_MOBILE_MONEY;
  const [selected, setSelected] = useState<MobileMoneyId | "invoice" | "">(methods.length === 1 && !allowInvoice ? methods[0].id : "");
  const [phoneNumber, setPhoneNumber] = useState(() => {
    try { return localStorage.getItem("portecv_default_momo_phone") || ""; } catch { return ""; }
  });

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
  const method = methods.find((m) => m.id === selected);
  const isInvoice = selected === "invoice";
  const valid = isInvoice ? true : selected ? isValidMobileMoneyNumber(selected, phoneNumber) : false;
  const manual = PAYMENT_MODE === "manual";

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-base">
          <Smartphone className="h-4 w-4 text-primary" />
          {allowInvoice ? tx("Moyen de paiement", "Payment method") : tx("Payer par mobile money", "Pay with mobile money")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 p-5">
        <div className="grid gap-2" role="radiogroup" aria-label={tx("Moyen de paiement", "Payment method")}>
          {methods.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={selected === m.id}
              onClick={() => setSelected(m.id)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                selected === m.id ? "border-primary bg-primary/5" : "hover:bg-muted/50",
              )}
            >
              <MobileMoneyBadge id={m.id} className="h-9 w-9" />
              <span className="flex-1">
                <span className="block font-medium">{m.name}</span>
                <span className="block text-sm text-muted-foreground">{m.operator}</span>
              </span>
              {selected === m.id && <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden />}
            </button>
          ))}
          {allowInvoice && (
            <button
              type="button"
              role="radio"
              aria-checked={isInvoice}
              onClick={() => setSelected("invoice")}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                isInvoice ? "border-primary bg-primary/5" : "hover:bg-muted/50",
              )}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-md border bg-muted"><FileText className="h-4 w-4 text-muted-foreground" aria-hidden /></span>
              <span className="flex-1">
                <span className="block font-medium">{tx("Facture ou bon de commande (entreprises)", "Invoice or purchase order (companies)")}</span>
                <span className="block text-sm text-muted-foreground">{tx("Paiement par virement", "Payment by bank transfer")}</span>
              </span>
              {isInvoice && <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden />}
            </button>
          )}
          {methods.length === 1 && (
            <p className="text-xs text-muted-foreground">{tx("Moov Money sera bientôt disponible.", "Moov Money will be available soon.")}</p>
          )}
        </div>

        {method && (
          <div className="space-y-2">
            <Label htmlFor="momo-phone">{manual ? tx("Numéro qui envoie le paiement", "Number sending the payment") : tx("Numéro à débiter", "Number to charge")}</Label>
            <div className="flex gap-2">
              <span className="flex h-11 w-16 items-center justify-center rounded-md border bg-muted text-sm font-medium sm:h-10">+241</span>
              <Input
                id="momo-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder={method.id === "mobicash" ? "06 XX XX XX" : "07 XX XX XX"}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(normalizeGabonPhone(e.target.value).slice(0, 9))}
                className="h-11 flex-1 tracking-wider tabular-nums sm:h-10"
                aria-invalid={phoneNumber.length > 0 && !valid}
                aria-describedby="momo-phone-hint"
              />
            </div>
            <p id="momo-phone-hint" className={cn("text-xs", phoneNumber.length >= 8 && !valid ? "text-destructive" : "text-muted-foreground")}>
              {phoneNumber.length >= 8 && !valid
                ? tx(`Ce numéro ne correspond pas à ${method.name}. ${method.hint}.`, `This number doesn't match ${method.name}.`)
                : manual
                  ? tx("Il nous sert à retrouver votre transfert.", "We use it to find your transfer.")
                  : tx("Une demande de paiement sera envoyée sur ce numéro.", "A payment request will be sent to this number.")}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
          <span className="text-sm text-muted-foreground">{tx("Montant à payer (TTC)", "Amount to pay (incl. VAT)")}</span>
          <span className="text-lg font-semibold tabular-nums">{formatPrice(totalAmount)}</span>
        </div>

        <Button
          className="w-full max-sm:h-11"
          onClick={() => onPaymentSelect(selected, isInvoice ? "" : normalizeGabonPhone(phoneNumber))}
          disabled={!valid || isProcessing}
        >
          {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isInvoice ? tx("Commander", "Place order") : manual ? tx("Continuer", "Continue") : tx(`Payer ${formatPrice(totalAmount)}`, `Pay ${formatPrice(totalAmount)}`)}
          {!isProcessing && <ArrowRight className="ml-2 h-4 w-4" />}
        </Button>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 flex-none" aria-hidden />
          {isInvoice
            ? tx("Facture pro forma et coordonnées de paiement envoyées par e-mail. Commande activée à réception du virement.", "Pro forma invoice and payment details sent by email. Order activated once the transfer is received.")
            : manual
            ? tx("Aucune carte bancaire. Vous verrez le numéro de PorteCV à l'étape suivante.", "No bank card. You'll see PorteCV's number on the next step.")
            : tx("Aucune carte bancaire. Vous validez le paiement sur votre téléphone.", "No bank card. You confirm the payment on your phone.")}
        </p>
      </CardContent>
    </Card>
  );
};

export default PaymentMethods;
