import { Button } from "@/components/ui/button";
import { ShoppingCart, CreditCard, Check } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { AVAILABLE_MOBILE_MONEY, MobileMoneyBadge } from "@/components/payments/MobileMoney";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { CV_PACKS, formatFCFA, getCvPacks } from "@/data/pricing";

/**
 * Packs de profils certifiés. Mêmes prix que la page Tarifs (src/data/pricing.ts) et que le
 * catalogue serveur (table price_catalog) : chaque crédit ouvre un PorteCV complet.
 */
const CVPackTable = () => {
  const { addToCart } = useCart();
  const tx = useTx();
  const { language } = useLanguage();
  const packs = getCvPacks(language);

  const handleAddToCart = async (index: number) => {
    const pack = CV_PACKS[index];
    // Connexion, rôle recruteur et message de confirmation : gérés par useCart
    await addToCart("cv_pack", pack.cartName, pack.priceFCFA, 1, undefined, pack.code);
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-3 sm:px-6 py-4 bg-muted border-b border-border">
        <h3 className="font-semibold text-foreground">{tx("Packs de profils certifiés", "Certified profile packs")}</h3>
        <a href="#comment-ca-marche" className="text-primary hover:underline text-sm font-medium">
          {tx("Comment ça marche ?", "How does it work?")}
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground">Pack</th>
              <th className="text-left px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground hidden sm:table-cell">{tx("Inclus", "Included")}</th>
              <th className="text-center px-3 sm:px-6 py-3 text-sm font-semibold text-muted-foreground">{tx("Prix HT", "Price excl. tax")}</th>
              <th className="text-right px-3 sm:px-6 py-3"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {packs.map((pack, index) => (
              <tr key={pack.code} className="border-b border-border last:border-b-0 hover:bg-muted/50">
                <td className="px-3 sm:px-6 py-4">
                  <span className="font-medium text-primary whitespace-nowrap">{pack.name}</span>
                  <p className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">{formatFCFA(Math.round(pack.priceFCFA / pack.count))} {tx("/ profil", "/ profile")}</p>
                </td>
                <td className="px-3 sm:px-6 py-4 hidden sm:table-cell">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {pack.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" />{b}</li>
                    ))}
                  </ul>
                </td>
                <td className="text-center px-3 sm:px-6 py-4 font-semibold text-foreground whitespace-nowrap tabular-nums">{formatFCFA(pack.priceFCFA)}</td>
                <td className="px-3 sm:px-6 py-4 text-right">
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={() => handleAddToCart(index)}
                    aria-label={tx(`Ajouter le pack ${pack.name} au panier`, `Add the ${pack.name} pack to cart`)}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="hidden sm:inline">{tx("Ajouter", "Add")}</span>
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
            {tx("Paiement :", "Payment:")}
          </span>
          <div className="flex flex-wrap gap-3">
            {AVAILABLE_MOBILE_MONEY.map((m) => <MobileMoneyBadge key={m.id} id={m.id} />)}
          </div>
          <span className="text-sm text-muted-foreground">{tx("Payé mais pas encore utilisé ? Remboursé sur demande sous 14 jours.", "Paid but not used yet? Refunded on request within 14 days.")}</span>
        </div>
      </div>
    </div>
  );
};

export default CVPackTable;
