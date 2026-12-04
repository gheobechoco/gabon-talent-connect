import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Smartphone, CheckCircle2, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import {
  MOBILE_MONEY,
  MobileMoneyBadge,
  MobileMoneyId,
  isValidMobileMoneyNumber,
  normalizeGabonPhone,
} from "@/components/payments/MobileMoney";

interface PaymentMethodsProps {
  onPaymentSelect: (method: string, phoneNumber?: string) => void;
  isProcessing: boolean;
  totalAmount: number;
}

/** Paiement uniquement par mobile money local : Airtel Money ou Moov Money. */
const PaymentMethods = ({ onPaymentSelect, isProcessing, totalAmount }: PaymentMethodsProps) => {
  const [selected, setSelected] = useState<MobileMoneyId | "">("");
  const [phoneNumber, setPhoneNumber] = useState(() => localStorage.getItem("portecv_default_momo_phone") || "");
  const [step, setStep] = useState<"select" | "details">("select");

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
  const method = MOBILE_MONEY.find((m) => m.id === selected);
  const valid = selected ? isValidMobileMoneyNumber(selected, phoneNumber) : false;

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-primary" />
          Payer par mobile money
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <AnimatePresence mode="wait">
          {step === "select" ? (
            <motion.div key="select" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <RadioGroup
                value={selected}
                onValueChange={(v) => {
                  setSelected(v as MobileMoneyId);
                  setStep("details");
                }}
              >
                <div className="grid gap-3">
                  {MOBILE_MONEY.map((m) => (
                    <Label
                      key={m.id}
                      htmlFor={m.id}
                      className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all ${
                        selected === m.id ? "border-primary bg-primary/5 shadow-md" : "border-border hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value={m.id} id={m.id} className="sr-only" />
                      <MobileMoneyBadge id={m.id} className="h-10" />
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{m.name}</p>
                        <p className="text-sm text-muted-foreground">{m.operator} · {m.hint}</p>
                      </div>
                      {selected === m.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
                    </Label>
                  ))}
                </div>
              </RadioGroup>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4" /> Aucune carte bancaire requise. Vous validez le paiement sur votre téléphone.
              </p>
            </motion.div>
          ) : (
            <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-4">
                {method && <MobileMoneyBadge id={method.id} className="h-10" />}
                <div>
                  <p className="text-lg font-semibold">{method?.name}</p>
                  <p className="text-sm text-muted-foreground">{method?.hint}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="momo-phone">Numéro de téléphone</Label>
                <div className="flex gap-2">
                  <Input value="+241" disabled className="w-20 bg-muted text-center font-medium" />
                  <Input
                    id="momo-phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder={method?.id === "mobicash" ? "06 XX XX XX" : "07 XX XX XX"}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(normalizeGabonPhone(e.target.value).slice(0, 9))}
                    className="flex-1 text-lg tracking-wider"
                    aria-invalid={phoneNumber.length > 0 && !valid}
                  />
                </div>
                {phoneNumber.length >= 8 && !valid ? (
                  <p className="text-xs text-destructive">Ce numéro ne correspond pas à {method?.name}. {method?.hint}.</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Une demande de paiement sera envoyée sur ce numéro.</p>
                )}
              </div>

              <div className="rounded-xl bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Montant à payer</span>
                  <span className="text-2xl font-bold text-primary">{formatPrice(totalAmount)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("select")} className="flex-1">Retour</Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={() => onPaymentSelect(selected, normalizeGabonPhone(phoneNumber))}
                  disabled={!valid || isProcessing}
                >
                  {isProcessing ? (<><Loader2 className="w-4 h-4 animate-spin" />Envoi…</>) : (<>Payer {formatPrice(totalAmount)}<ArrowRight className="w-4 h-4" /></>)}
                </Button>
              </div>
              <p className="text-center text-xs text-muted-foreground">
                Composez votre code secret {method?.name} sur votre téléphone pour valider.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

export default PaymentMethods;
