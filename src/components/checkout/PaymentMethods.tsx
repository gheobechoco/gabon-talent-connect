import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  CreditCard, 
  Smartphone, 
  Building2,
  CheckCircle2,
  ArrowRight,
  Loader2
} from "lucide-react";
import airtelMoneyLogo from "@/assets/payments/airtel-money.png";
import moovMoneyLogo from "@/assets/payments/moov-money.png";

interface PaymentMethodsProps {
  onPaymentSelect: (method: string, phoneNumber?: string) => void;
  isProcessing: boolean;
  totalAmount: number;
}

const PaymentMethods = ({ onPaymentSelect, isProcessing, totalAmount }: PaymentMethodsProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [step, setStep] = useState<"select" | "details">("select");

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
  };

  const paymentMethods = [
    {
      id: "airtel_money",
      name: "Airtel Money",
      icon: Smartphone,
      logo: airtelMoneyLogo,
      color: "bg-gradient-to-r from-red-500 to-red-600",
      description: "Paiement mobile via Airtel Money",
      prefix: "+241 07",
    },
    {
      id: "moov_money",
      name: "Moov Money",
      icon: Smartphone,
      logo: moovMoneyLogo,
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
      description: "Paiement mobile via Moov Money",
      prefix: "+241 06",
    },
    {
      id: "orange_money",
      name: "Orange Money",
      icon: Smartphone,
      color: "bg-gradient-to-r from-orange-500 to-orange-600",
      description: "Paiement mobile via Orange Money",
      prefix: "+241 07",
    },
    {
      id: "card",
      name: "Carte bancaire",
      icon: CreditCard,
      color: "bg-gradient-to-r from-slate-600 to-slate-700",
      description: "VISA, Mastercard, PayPal",
    },
    {
      id: "bank_transfer",
      name: "Virement bancaire",
      icon: Building2,
      color: "bg-gradient-to-r from-emerald-500 to-emerald-600",
      description: "Virement bancaire direct",
    },
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    const method = paymentMethods.find((m) => m.id === methodId);
    if (method && ["airtel_money", "moov_money", "orange_money"].includes(methodId)) {
      setStep("details");
    }
  };

  const handleConfirmPayment = () => {
    onPaymentSelect(selectedMethod, phoneNumber);
  };

  const selectedMethodData = paymentMethods.find((m) => m.id === selectedMethod);

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          Choisissez votre mode de paiement
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <AnimatePresence mode="wait">
          {step === "select" ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <RadioGroup value={selectedMethod} onValueChange={handleMethodSelect}>
                <div className="grid gap-3">
                  {paymentMethods.map((method) => (
                    <motion.div
                      key={method.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Label
                        htmlFor={method.id}
                        className={`
                          flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer
                          transition-all duration-200
                          ${selectedMethod === method.id 
                            ? "border-primary bg-primary/5 shadow-md" 
                            : "border-border hover:border-primary/50 hover:bg-muted/50"
                          }
                        `}
                      >
                        <RadioGroupItem value={method.id} id={method.id} className="sr-only" />
                        <div className={`w-12 h-12 rounded-xl ${method.logo ? '' : method.color} flex items-center justify-center shadow-lg overflow-hidden`}>
                          {method.logo ? (
                            <img src={method.logo} alt={method.name} className="w-full h-full object-contain p-1" />
                          ) : (
                            <method.icon className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{method.name}</p>
                          <p className="text-sm text-muted-foreground">{method.description}</p>
                        </div>
                        {selectedMethod === method.id && (
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                        )}
                      </Label>
                    </motion.div>
                  ))}
                </div>
              </RadioGroup>

              {selectedMethod && !["airtel_money", "moov_money", "orange_money"].includes(selectedMethod) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6"
                >
                  <Button
                    className="w-full gap-2"
                    size="lg"
                    onClick={handleConfirmPayment}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Traitement...
                      </>
                    ) : (
                      <>
                        Payer {formatPrice(totalAmount)}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Selected method header */}
              <div className={`p-4 rounded-xl ${selectedMethodData?.color} text-white`}>
                <div className="flex items-center gap-3">
                  {selectedMethodData?.logo ? (
                    <div className="w-12 h-12 rounded-xl bg-white/20 overflow-hidden flex items-center justify-center">
                      <img src={selectedMethodData.logo} alt={selectedMethodData.name} className="w-10 h-10 object-contain" />
                    </div>
                  ) : selectedMethodData ? (
                    <selectedMethodData.icon className="w-8 h-8" />
                  ) : null}
                  <div>
                    <p className="font-semibold text-lg">{selectedMethodData?.name}</p>
                    <p className="text-white/80 text-sm">Entrez votre numéro de téléphone</p>
                  </div>
                </div>
              </div>

              {/* Phone input */}
              <div className="space-y-2">
                <Label htmlFor="phone">Numéro de téléphone</Label>
                <div className="flex gap-2">
                  <Input
                    value={selectedMethodData?.prefix || "+241"}
                    disabled
                    className="w-24 text-center font-medium bg-muted"
                  />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="XX XX XX XX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 8))}
                    className="flex-1 text-lg tracking-wider"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Un SMS de confirmation sera envoyé à ce numéro
                </p>
              </div>

              {/* Amount summary */}
              <div className="bg-muted/50 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Montant à payer</span>
                  <span className="text-2xl font-bold text-primary">{formatPrice(totalAmount)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep("select");
                    setPhoneNumber("");
                  }}
                  className="flex-1"
                >
                  Retour
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={handleConfirmPayment}
                  disabled={phoneNumber.length < 8 || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Envoi...
                    </>
                  ) : (
                    <>
                      Confirmer
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

              {/* Info */}
              <p className="text-xs text-center text-muted-foreground">
                Vous recevrez une notification {selectedMethodData?.name} pour valider le paiement
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

export default PaymentMethods;
