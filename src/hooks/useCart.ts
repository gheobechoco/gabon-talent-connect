// src/hooks/useCart.ts
/**
 * Panier du recruteur (table cart_items, une ligne par article, RLS : chacun son panier).
 *
 * - Toutes les instances du hook restent synchronisées (en-tête, pages d'offres, panier) :
 *   chaque modification émet l'événement « portecv:cart-changed » et chaque instance se recharge.
 * - Le prix facturé est celui du catalogue serveur (code price_catalog), pas celui affiché ici.
 * - Les règles d'accès sont gérées ici une fois pour toutes : visiteur non connecté → connexion
 *   (avec retour à la page), compte non recruteur → message clair.
 */
import { createElement, useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { ToastAction, type ToastActionElement } from "@/components/ui/toast";
import { cartItemSchema, validateWithSchema } from "@/lib/validations";
import { db } from "@/lib/db";
import type { CatalogCode } from "@/lib/payments";

interface CartItem {
  id: string;
  user_id: string;
  item_type: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  /** Code du catalogue serveur (price_catalog) ; vide pour les anciens articles */
  code?: string | null;
  created_at: string;
}

/** create_order refuse plus de 20 exemplaires d'un article : même limite dans le panier */
export const CART_MAX_QUANTITY = 20;

const CART_EVENT = "portecv:cart-changed";
const announce = () => window.dispatchEvent(new Event(CART_EVENT));

/** Colonne « code » absente ou code pas encore au catalogue (migration non appliquée) */
const isCodeProblem = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === "42703" || e.code === "23503" || e.code === "PGRST204" || /code/i.test(e.message ?? ""));

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user, roles } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchCart = useCallback(async () => {
    if (!user) { setItems([]); return; }
    setIsLoading(true);
    const { data, error } = await supabase
      .from("cart_items")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) console.error("Error fetching cart:", error);
    else setItems((data as CartItem[]) || []);
    setIsLoading(false);
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  // Synchronisation entre toutes les instances (badge de l'en-tête, panier, pages d'offres)
  useEffect(() => {
    const onChange = () => { fetchCart(); };
    window.addEventListener(CART_EVENT, onChange);
    return () => window.removeEventListener(CART_EVENT, onChange);
  }, [fetchCart]);

  const failed = (description?: string) =>
    toast({
      title: tx("Ajout impossible", "Could not add to cart"),
      description: description ?? tx("Réessayez dans un instant.", "Please try again shortly."),
      variant: "destructive",
    });

  /**
   * Ajoute un article au panier. Renvoie true si l'article est dans le panier.
   * @param baseType - "job_posting" ou "cv_pack"
   * @param itemName - Nom de l'article (doit correspondre au catalogue serveur)
   * @param unitPrice - Prix unitaire HT affiché
   * @param quantity - Quantité (défaut 1)
   * @param variant - Anciens articles CV à l'unité (plus vendus)
   * @param code - Code du catalogue serveur (price_catalog) : c'est lui qui fixe le prix facturé
   */
  const addToCart = async (
    baseType: string,
    itemName: string,
    unitPrice: number,
    quantity = 1,
    variant?: "medium" | "premium",
    code?: CatalogCode,
  ): Promise<boolean> => {
    // Visiteur : connexion (ou inscription recruteur), puis retour à cette page
    if (!user) {
      toast({
        title: tx("Connexion requise", "Sign-in required"),
        description: tx("Connectez-vous avec un compte recruteur pour acheter. Vous reviendrez ensuite sur cette page.", "Sign in with a recruiter account to buy. You'll come back to this page afterwards."),
      });
      const back = encodeURIComponent(location.pathname + location.search);
      navigate(`/auth?role=recruiter&redirect=${back}`);
      return false;
    }
    // Rôles chargés et aucun n'est « recruteur » (un compte peut en avoir plusieurs)
    if (roles.length > 0 && !roles.includes("recruiter")) {
      toast({
        title: tx("Réservé aux recruteurs", "Recruiters only"),
        description: tx("Les achats d'annonces et de profils se font avec un compte recruteur. Les étudiants n'ont rien à payer, et les écoles passent par un devis.", "Job posts and profiles are bought with a recruiter account. Students never pay, and schools get a quote."),
        variant: "destructive",
      });
      return false;
    }

    const itemType = baseType === "cv" && variant ? `cv_${variant}` : baseType;
    const validation = validateWithSchema(cartItemSchema, { itemType, itemName, unitPrice, quantity });
    if (!validation.success) { failed(validation.errors[0]); return false; }
    const v = validation.data;

    // Même article déjà présent → on augmente la quantité
    const existing = items.find((i) => i.item_type === itemType && i.item_name === itemName);
    if (existing) {
      const next = existing.quantity + quantity;
      if (next > CART_MAX_QUANTITY) {
        failed(tx(`Au plus ${CART_MAX_QUANTITY} exemplaires du même article par commande.`, `At most ${CART_MAX_QUANTITY} of the same item per order.`));
        return false;
      }
      const { error } = await supabase.from("cart_items").update({ quantity: next }).eq("id", existing.id);
      if (error) { console.error("Error updating cart:", error); failed(); return false; }
    } else {
      const row = { user_id: user.id, item_type: v.itemType, item_name: v.itemName, unit_price: v.unitPrice, quantity: v.quantity };
      // db (non typé) : la colonne « code » n'est pas dans types.ts
      let { error } = await db.from("cart_items").insert(code ? { ...row, code } : row);
      // Base pas encore à jour : sans le code, le serveur retrouve l'article par son nom (catalog_code_for)
      if (error && code && isCodeProblem(error)) ({ error } = await db.from("cart_items").insert(row));
      if (error) { console.error("Error adding to cart:", error); failed(); return false; }
    }

    announce();
    toast({
      title: tx("Ajouté au panier", "Added to cart"),
      description: itemName,
      action: createElement(
        ToastAction,
        { altText: tx("Voir le panier", "View cart"), onClick: () => navigate("/checkout") },
        tx("Voir le panier", "View cart"),
      ) as unknown as ToastActionElement,
    });
    return true;
  };

  const removeFromCart = async (itemId: string) => {
    const { error } = await supabase.from("cart_items").delete().eq("id", itemId);
    if (error) {
      console.error("Error removing from cart:", error);
      toast({ title: tx("Suppression impossible", "Could not remove"), variant: "destructive" });
      return;
    }
    announce();
    toast({ title: tx("Article retiré du panier", "Item removed from cart") });
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return removeFromCart(itemId);
    if (!Number.isInteger(quantity) || quantity > CART_MAX_QUANTITY) {
      toast({
        title: tx("Quantité non autorisée", "Quantity not allowed"),
        description: tx(`Entre 1 et ${CART_MAX_QUANTITY} exemplaires par article.`, `Between 1 and ${CART_MAX_QUANTITY} per item.`),
        variant: "destructive",
      });
      return;
    }
    // Mise à jour immédiate à l'écran, puis enregistrement
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
    const { error } = await supabase.from("cart_items").update({ quantity }).eq("id", itemId);
    if (error) {
      console.error("Error updating quantity:", error);
      toast({ title: tx("Modification impossible", "Could not update"), variant: "destructive" });
    }
    announce();
  };

  const clearCart = async () => {
    if (!user) return;
    const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id);
    if (error) { console.error("Error clearing cart:", error); return; }
    setItems([]);
    announce();
  };

  const totalAmount = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    isLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalAmount,
    itemCount,
    refetch: fetchCart,
  };
};
