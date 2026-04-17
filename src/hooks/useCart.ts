// src/hooks/useCart.ts
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cartItemSchema, validateWithSchema } from "@/lib/validations";

interface CartItem {
  id: string;
  user_id: string;
  item_type: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  created_at: string;
}

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchCart = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchCart();
    else setItems([]);
  }, [user]);

  /**
   * Ajoute un article au panier.
   * @param baseType - Type de base ("cv" ou "job_posting")
   * @param itemName - Nom de l'article
   * @param unitPrice - Prix unitaire HT
   * @param quantity - Quantité (défaut 1)
   * @param variant - Pour les CV : "medium" ou "premium" (optionnel)
   */
  const addToCart = async (
    baseType: string,
    itemName: string,
    unitPrice: number,
    quantity = 1,
    variant?: "medium" | "premium"
  ) => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour ajouter au panier",
        variant: "destructive",
      });
      return false;
    }

    // Construire item_type en fonction du variant
    let itemType = baseType;
    if (baseType === "cv" && variant) {
      itemType = `cv_${variant}`; // "cv_medium" ou "cv_premium"
    } else if (baseType === "job_posting") {
      itemType = "job_posting";
    }

    // Validation
    const validation = validateWithSchema(cartItemSchema, {
      itemType,
      itemName,
      unitPrice,
      quantity,
    });

    if (!validation.success) {
      toast({
        title: "Erreur de validation",
        description: validation.errors[0],
        variant: "destructive",
      });
      return false;
    }

    const validatedData = validation.data;

    try {
      // Vérifier si un article identique existe déjà (même item_type et item_name)
      const existingItem = items.find(
        (item) => item.item_type === itemType && item.item_name === itemName
      );

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > 100) {
          toast({
            title: "Limite atteinte",
            description: "La quantité maximale est 100",
            variant: "destructive",
          });
          return false;
        }
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: newQuantity })
          .eq("id", existingItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("cart_items")
          .insert({
            user_id: user.id,
            item_type: validatedData.itemType,
            item_name: validatedData.itemName,
            unit_price: validatedData.unitPrice,
            quantity: validatedData.quantity,
          });
        if (error) throw error;
      }

      await fetchCart();
      toast({
        title: "Ajouté au panier",
        description: `${itemName} a été ajouté à votre panier`,
      });
      return true;
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter au panier",
        variant: "destructive",
      });
      return false;
    }
  };

  const removeFromCart = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("id", itemId);
      if (error) throw error;
      await fetchCart();
      toast({ title: "Article supprimé", description: "L'article a été retiré du panier" });
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return removeFromCart(itemId);
    if (!Number.isInteger(quantity) || quantity > 100) {
      toast({
        title: "Erreur de validation",
        description: "La quantité doit être un nombre entier entre 1 et 100",
        variant: "destructive",
      });
      return;
    }
    try {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity })
        .eq("id", itemId);
      if (error) throw error;
      await fetchCart();
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const clearCart = async () => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);
      if (error) throw error;
      setItems([]);
    } catch (error) {
      console.error("Error clearing cart:", error);
    }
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