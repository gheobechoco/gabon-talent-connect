import { Button } from "@/components/ui/button";
import { ShoppingCart, CreditCard, Check } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { MOBILE_MONEY, MobileMoneyBadge } from "@/components/payments/MobileMoney";
import { useToast } from "@/hooks/use-toast";
import { CV_PACKS, formatFCFA } from "@/data/pricing";

/**
 * Packs d'accès à la CVthèque. Mêmes prix que la page Tarifs (src/data/pricing.ts) et que le
 * catalogue serveur (table price_catalog) : chaque crédit permet de consulter un PorteCV complet,
 * Medium ou Premium.
 */
const CVPackTable = () => {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = async (name: string, price: number) => {
    const ok = await addToCart("cv_pack", `Pack ${name}`, price);
    if (ok !== false) toast({ title: "Ajouté au panier", description: `Pack ${name} a été ajouté à votre panier.` });
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-3 sm:px-6 py-4 bg-muted border-b border-border">
        <h3 className="font-semibold text-foreground">Nos packs CV</h3>
        <a href="#comment-ca-marche" className="text-primary hover:underline text-sm font-medium">
          Comment ça marche ?
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground">Pack</th>
              <th className="text-left px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground hidden sm:table-cell">Inclus</th>
              <th className="text-center px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground">Prix HT</th>
              <th className="text-right px-3 sm:px-6 py-3"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {CV_PACKS.map((pack) => (
              <tr key={pack.name} className="border-b border-border last:border-b-0 hover:bg-muted/50">
                <td className="px-3 sm:px-6 py-4">
                  <span className="font-medium text-primary whitespace-nowrap">{pack.name}</span>
                  <p className="text-xs text-muted-foreground whitespace-nowrap">{formatFCFA(Math.round(pack.priceFCFA / pack.count))} / CV</p>
                </td>
                <td className="px-3 sm:px-6 py-4 hidden sm:table-cell">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {pack.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" />{b}</li>
                    ))}
                  </ul>
                </td>
                <td className="text-center px-3 sm:px-6 py-4 font-semibold text-foreground whitespace-nowrap">{formatFCFA(pack.priceFCFA)}</td>
                <td className="px-3 sm:px-6 py-4 text-right">
                  <Button
                    size="sm"
                    className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                    onClick={() => handleAddToCart(pack.name, pack.priceFCFA)}
                    aria-label={`Ajouter le pack ${pack.name} au panier`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="hidden sm:inline">Ajouter</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-3 sm:px-6 py-4 bg-muted/50 border-t border-border">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Paiement mobile :
          </span>
          <div className="flex flex-wrap gap-3">
            {MOBILE_MONEY.map((m) => <MobileMoneyBadge key={m.id} id={m.id} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVPackTable;
