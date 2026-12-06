// src/pages/Checkout.tsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { CART_MAX_QUANTITY, useCart } from "@/hooks/useCart";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PaymentMethods from "@/components/checkout/PaymentMethods";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createOrderFromCart, isRetiredCartItem, startPayment, waitForPayment, PAYMENT_MODE } from "@/lib/payments";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { ManualPaymentPanel } from "@/components/payments/ManualPaymentPanel";
import type { MobileMoneyId } from "@/components/payments/MobileMoney";
import { isMissingSchema } from "@/lib/db";
import { paymentMethodLabel } from "@/components/payments/MobileMoney";
import { useToast } from "@/hooks/use-toast";
import { useConfetti } from "@/hooks/useConfetti";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Package,
  CheckCircle2,
} from "lucide-react";

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireStars } = useConfetti();
  const tx = useTx();
  const { items, isLoading, removeFromCart, updateQuantity, clearCart, totalAmount } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [waiting, setWaiting] = useState<{ phone: string; method: string } | null>(null);
  // Paiement par transfert : commande créée, en attente de l'identifiant de transaction
  const [manualOrder, setManualOrder] = useState<{ id: string; amount: number; method: MobileMoneyId | "invoice" } | null>(null);
  // Anciens articles (packs CV, CV à l'unité) retirés de la vente : la base refuserait la commande
  const retiredItems = items.filter(isRetiredCartItem);
  const [proofSent, setProofSent] = useState(false);

  useEffect(() => {
    if (!user) navigate("/auth");
  }, [user, navigate]);

  const handlePayment = async (method: string, phoneNumber?: string) => {
    if (items.length === 0) {
      toast({ title: "Panier vide", description: "Ajoutez des articles", variant: "destructive" });
      return;
    }

    if (retiredItems.length > 0) {
      toast({ title: tx("Article plus disponible", "Item no longer available"), description: tx("Retirez les articles signalés de votre panier.", "Remove the flagged items from your cart."), variant: "destructive" });
      return;
    }

    const isInvoice = method === "invoice";
    if (!phoneNumber && !isInvoice) {
      toast({ title: "Numéro manquant", description: "Indiquez le numéro Mobile Money à débiter.", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Commande créée par la base, aux prix du catalogue serveur
      const orderId = await createOrderFromCart(method, isInvoice ? "" : phoneNumber ?? "");
      if (!isInvoice && phoneNumber) localStorage.setItem("portecv_default_momo_phone", phoneNumber);
      await clearCart();

      // Facture / bon de commande : paiement par virement, référence saisie ensuite (même vérification par l'équipe)
      if (PAYMENT_MODE === "manual" || isInvoice) {
        // 2. Montant exact calculé par la base (TVA incluse), puis instructions de transfert
        // Page de paiement de la commande : adresse stable, réutilisable depuis Facturation ou un e-mail
        navigate(`/paiement/${orderId}`);
        return;
      }

      // 2. Demande de paiement envoyée sur le téléphone
      const started = await startPayment(orderId);
      if (started.status === "paid") return onPaid();

      // 3. Attente de la validation par le client (code secret Mobile Money)
      setWaiting({ phone: phoneNumber ?? "", method });
      const status = await waitForPayment(orderId);
      setWaiting(null);
      if (status === "paid") return onPaid();
      if (status === "failed") {
        toast({ title: "Paiement refusé", description: "L'opérateur a refusé ou annulé le paiement. Vous pouvez réessayer depuis Facturation.", variant: "destructive" });
      } else {
        toast({ title: "Paiement en attente", description: "Nous n'avons pas encore reçu la confirmation. Votre commande reste visible dans Facturation." });
      }
      navigate("/facturation");
    } catch (error) {
      console.error(error);
      setWaiting(null);
      const message = error instanceof Error ? error.message : "";
      toast({
        title: "Paiement impossible",
        description: isMissingSchema(error) ? "Le paiement en ligne n'est pas encore activé sur ce serveur." : message || "Impossible de créer la commande",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const onPaid = () => {
    setOrderSuccess(true);
    fireConfetti();
    setTimeout(() => fireStars(), 500);
    toast({ title: "Paiement confirmé", description: "Votre facture est disponible dans Facturation." });
    setTimeout(() => navigate("/facturation"), 3000);
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(price) + " FCFA";

  const getItemDisplayName = (item: { item_type: string; item_name: string }) => {
    if (item.item_type === "job_posting") return item.item_name;
    if (item.item_type === "cv_medium") return `${item.item_name} (Medium)`;
    if (item.item_type === "cv_premium") return `${item.item_name} (Premium)`;
    return item.item_name;
  };

  if (manualOrder) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto max-w-xl px-4 py-10">
          {proofSent ? (
            <div className="text-center" role="status">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600"><CheckCircle2 className="h-7 w-7 text-white" /></div>
              <h1 className="text-2xl font-semibold">{tx("Paiement envoyé pour vérification", "Payment sent for review")}</h1>
              <p className="mt-2 text-muted-foreground">{manualOrder.method === "invoice"
                ? tx("Nous vérifions la réception de votre virement. Vous recevrez une notification dès que votre commande est active.", "We are checking that your transfer has arrived. You'll be notified as soon as your order is active.")
                : tx("Nous vérifions votre transfert sous 24 h ouvrées. Vous recevrez une notification dès que votre commande est active.", "We check your transfer within 1 business day. You'll be notified as soon as your order is active.")}</p>
              <div className="mt-6 flex justify-center gap-2">
                <Button asChild><Link to="/facturation">Voir mes commandes</Link></Button>
                <Button asChild variant="outline"><Link to="/espace-recruteur">Espace recruteur</Link></Button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold">{manualOrder.method === "invoice" ? tx("Commande enregistrée", "Order recorded") : tx("Finaliser le paiement", "Complete the payment")}</h1>
              <p className="mb-6 mt-1 text-sm text-muted-foreground">{manualOrder.method === "invoice"
                ? tx("Vous recevez la facture pro forma par e-mail. Il restera à saisir la référence du virement.", "You'll receive the pro forma invoice by email. You'll then enter the transfer reference.")
                : tx("Commande créée. Il reste à envoyer le transfert puis à saisir sa référence.", "Order created. Send the transfer, then enter its reference.")}</p>
              <Card><CardContent className="p-5">
                <ManualPaymentPanel
                  orderId={manualOrder.id}
                  amount={manualOrder.amount}
                  method={manualOrder.method}
                  onSubmitted={() => setProofSent(true)}
                  onLater={() => navigate("/facturation")}
                />
              </CardContent></Card>
            </>
          )}
        </main>
        <Footer />
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <div className="text-center max-w-md" role="status" aria-live="polite">
            <div className="w-16 h-16 mx-auto mb-6 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <h1 className="text-2xl font-bold mb-3">Validez le paiement sur votre téléphone</h1>
            <p className="text-muted-foreground mb-2">
              Une demande {paymentMethodLabel(waiting.method)} a été envoyée au <strong>{waiting.phone}</strong>.
            </p>
            <p className="text-muted-foreground text-sm">
              Composez votre code secret Mobile Money pour confirmer. Cette page se met à jour automatiquement (3 minutes maximum).
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 mx-auto mb-6 bg-emerald-600 rounded-full flex items-center justify-center"
            >
              <CheckCircle2 className="w-9 h-9 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold mb-3 flex items-center justify-center gap-2">
              Félicitations !
            </h1>
            <p className="text-lg text-muted-foreground mb-6">Votre commande a été créée. Redirection...</p>
            <div className="flex items-center justify-center gap-2 text-sm">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Redirection en cours...
            </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <Link to="/espace-recruteur" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" /> Retour
            </Link>
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" /> Mon panier
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {isLoading ? (
                <Card><CardContent className="py-8"><div className="animate-pulse space-y-4">...</div></CardContent></Card>
              ) : items.length === 0 ? (
                <Card>
                  <CardContent className="py-16 text-center">
                    <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                    <h3 className="text-xl font-semibold mb-2">Votre panier est vide</h3>
                    <p className="text-muted-foreground mb-6">Découvrez nos offres et packs pour les recruteurs</p>
                    <Link to="/espace-recruteur"><Button>Voir les offres</Button></Link>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {items.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Package className="w-8 h-8 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold">{getItemDisplayName(item)}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.item_type.startsWith("cv_pack") ? tx("Pack de profils certifiés", "Certified profile pack") : item.item_type.startsWith("cv") ? tx("CV à l'unité", "Single CV") : tx("Annonce", "Job listing")}
                            </p>
                            {isRetiredCartItem(item) && (
                              <p className="mt-1 text-sm text-destructive" role="alert">{tx("Cet article n'est plus vendu : retirez-le du panier. Voir les packs de profils certifiés sur la page Tarifs.", "This item is no longer sold: remove it from your cart. See certified profile packs on the Pricing page.")}</p>
                            )}
                            <p className="text-primary font-semibold mt-1">{formatPrice(item.unit_price)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" aria-label={tx("Retirer un exemplaire", "Remove one")} onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-8 w-8" disabled={item.quantity >= CART_MAX_QUANTITY} aria-label={tx("Ajouter un exemplaire", "Add one")} onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="text-right min-w-[100px]">
                            <p className="font-semibold">{formatPrice(item.unit_price * item.quantity)}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeFromCart(item.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <PaymentMethods onPaymentSelect={handlePayment} isProcessing={isProcessing} totalAmount={Math.round(totalAmount * 1.18)} allowInvoice />
                  <p className="text-xs text-muted-foreground">En passant commande, vous acceptez les <Link to="/cgv" className="underline underline-offset-2 hover:text-foreground">conditions générales de vente</Link>.</p>
                </>
              )}
            </div>

            <div>
              <Card className="sticky top-24">
                <CardHeader><CardTitle>Récapitulatif</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between"><span className="text-muted-foreground">Sous-total</span><span>{formatPrice(totalAmount)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">TVA (18%)</span><span>{formatPrice(Math.round(totalAmount * 0.18))}</span></div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="text-primary">{formatPrice(Math.round(totalAmount * 1.18))}</span></div>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;