// src/pages/Checkout.tsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/hooks/useCart";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PaymentMethods from "@/components/checkout/PaymentMethods";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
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
  PartyPopper,
} from "lucide-react";

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireStars } = useConfetti();
  const { items, isLoading, removeFromCart, updateQuantity, clearCart, totalAmount } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    if (!user) navigate("/auth");
  }, [user, navigate]);

  const handlePayment = async (method: string, phoneNumber?: string) => {
    if (items.length === 0) {
      toast({ title: "Panier vide", description: "Ajoutez des articles", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user!.id,
          total_amount: Math.round(totalAmount * 1.18),
          currency: "XAF",
          status: "pending",
          payment_method: method,
        })
        .select("id")
        .single();
      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        item_type: item.item_type,
        item_name: item.item_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
      }));
      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      await clearCart();
      setOrderSuccess(true);
      fireConfetti();
      setTimeout(() => fireStars(), 500);
      if (phoneNumber) localStorage.setItem("portecv_default_momo_phone", phoneNumber);
      toast({ title: "🎉 Commande créée !", description: "Validez le paiement sur votre téléphone. Votre facture est dans Facturation." });
      setTimeout(() => navigate("/facturation"), 3000);
    } catch (error) {
      console.error(error);
      toast({ title: "Erreur", description: "Impossible de créer la commande", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(price) + " FCFA";

  const getItemDisplayName = (item: any) => {
    if (item.item_type === "job_posting") return item.item_name;
    if (item.item_type === "cv_medium") return `${item.item_name} (Medium)`;
    if (item.item_type === "cv_premium") return `${item.item_name} (Premium)`;
    return item.item_name;
  };

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center"
            >
              <CheckCircle2 className="w-14 h-14 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold mb-3 flex items-center justify-center gap-2">
              <PartyPopper className="w-8 h-8 text-amber-500" /> Félicitations !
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
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <ShoppingCart className="w-8 h-8" /> Mon panier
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
                              {item.item_type.startsWith("cv_") ? "CV à l'unité" : "Annonce d'emploi"}
                            </p>
                            <p className="text-primary font-semibold mt-1">{formatPrice(item.unit_price)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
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
                  <PaymentMethods onPaymentSelect={handlePayment} isProcessing={isProcessing} totalAmount={Math.round(totalAmount * 1.18)} />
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