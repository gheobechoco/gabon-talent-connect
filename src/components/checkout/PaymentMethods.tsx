import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import {
  MOBILE_MONEY,
  MobileMoneyBadge,
  MobileMoneyId,
  isMobileMoneyAvailable,
  isValidMobileMoneyNumber,
  normalizeGabonPhone,
} from "@/components/payments/MobileMoney";
import { PAYMENT_MODE } from "@/lib/payments";
import { cn } from "@/lib/utils";

interface PaymentMethodsProps {
  onPaymentSelect: (method: string, phoneNumber?: string) => void;
  isProcessing: boolean;
  totalAmount: number;
}

/**
 * Choix du moyen de paiement : Airtel Money ou Moov Money, rien d'autre.
 * Un moyen sans numéro de réception (PAYMENT_RECEIVERS) est affiché grisé, « Bientôt disponible ».
 * Airtel Money est présélectionné quand c'est le seul disponible.
 * En mode « manual », l'étape suivante affiche les instructions de transfert (ManualPaymentPanel).
 */
const PaymentMethods = ({ onPaymentSelect, isProcessing, totalAmount }: PaymentMethodsProps) => {
  const tx = useTx();
  const available = MOBILE_MONEY.filter((m) => isMobileMoneyAvailable(m.id));
  const [selected, setSelected] = useState<MobileMoneyId | "">(available.length === 1 ? available[0].id : "");
  const [phoneNumber, setPhoneNumber] = useState(() => {
    try { return localStorage.getItem("portecv_default_momo_phone") || ""; } catch { return ""; }
  });

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
  const method = MOBILE_MONEY.find((m) => m.id === selected);
  const valid = selected ? isValidMobileMoneyNumber(selected, phoneNumber) : false;
  const manual = PAYMENT_MODE === "manual";

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-base">
          <Smartphone className="h-4 w-4 text-primary" />
          {tx("Payer par mobile money", "Pay with mobile money")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 p-5">
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={tx("Moyen de paiement", "Payment method")}>
          {MOBILE_MONEY.map((m) => {
            const on = isMobileMoneyAvailable(m.id);
            const checked = selected === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-disabled={!on}
                disabled={!on}
                onClick={() => on && setSelected(m.id)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                  checked && "border-primary bg-primary/5",
                  on && !checked && "hover:bg-muted/50",
                  !on && "cursor-not-allowed bg-muted/40",
                )}
              >
                <MobileMoneyBadge id={m.id} className={cn("h-11 w-11", !on && "opacity-50 grayscale")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-medium", !on && "text-muted-foreground")}>{m.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {on ? tx("Disponible", "Available") : tx("Bientôt disponible", "Coming soon")}
                  </span>
                </span>
                {checked && <CheckCircle2 className="h-5 w-5 flex-none text-primary" aria-hidden />}
              </button>
            );
          })}
        </div>

        {method && (
          <div className="space-y-2">
            <Label htmlFor="momo-phone">{manual ? tx(`Votre numéro ${method.name}`, `Your ${method.name} number`) : tx("Numéro à débiter", "Number to charge")}</Label>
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
                  ? tx("Le numéro qui envoie le transfert : il nous sert à le retrouver.", "The number sending the transfer: we use it to find it.")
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
          onClick={() => onPaymentSelect(selected, normalizeGabonPhone(phoneNumber))}
          disabled={!valid || isProcessing}
        >
          {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {manual ? tx("Continuer", "Continue") : tx(`Payer ${formatPrice(totalAmount)}`, `Pay ${formatPrice(totalAmount)}`)}
          {!isProcessing && <ArrowRight className="ml-2 h-4 w-4" />}
        </Button>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 flex-none" aria-hidden />
          {manual
            ? tx("Paiement uniquement par mobile money. Vous verrez le numéro de PorteCV à l'étape suivante.", "Mobile money only. You'll see PorteCV's number on the next step.")
            : tx("Paiement uniquement par mobile money. Vous validez le paiement sur votre téléphone.", "Mobile money only. You confirm the payment on your phone.")}
        </p>
      </CardContent>
    </Card>
  );
};

export default PaymentMethods;
