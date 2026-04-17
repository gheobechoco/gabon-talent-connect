import { Button } from "@/components/ui/button";
import { Info, ShoppingCart, CreditCard } from "lucide-react";
import airtelMoney from "@/assets/airtel-money.png";
import moovMoney from "@/assets/moov-money.png";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";

// Packs Medium (CV standards)
const mediumPacks = [
  { name: "20 CV Medium", priceFCFA: 50000, priceUSD: 89.29, count: 20, type: "medium" as const },
  { name: "50 CV Medium", priceFCFA: 100000, priceUSD: 178.57, count: 50, type: "medium" as const },
  { name: "100 CV Medium", priceFCFA: 150000, priceUSD: 267.86, count: 100, type: "medium" as const },
];

// Packs Premium (CV haut de gamme)
const premiumPacks = [
  { name: "20 CV Premium", priceFCFA: 90000, priceUSD: 160.71, count: 20, type: "premium" as const },
  { name: "50 CV Premium", priceFCFA: 180000, priceUSD: 321.43, count: 50, type: "premium" as const },
  { name: "100 CV Premium", priceFCFA: 270000, priceUSD: 482.14, count: 100, type: "premium" as const },
];

const CVPackTable = () => {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (packName: string, price: number, type: "medium" | "premium") => {
    addToCart("cv", packName, price, 1, type);
    toast({
      title: "Ajouté au panier",
      description: `${packName} a été ajouté à votre panier.`,
    });
  };

  const paymentMethods = [
    { name: "Airtel Money", logo: airtelMoney },
    { name: "Moov Money", logo: moovMoney },
  ];

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-muted border-b border-border">
        <h3 className="font-semibold text-foreground">Nos packs CV</h3>
        <a href="#comment-ca-marche" className="text-primary hover:underline text-sm font-medium">
          Comment ça marche ?
        </a>
      </div>

      {/* Deux tableaux côte à côte */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
        {/* Colonne Medium */}
        <div>
          <div className="bg-muted/30 px-6 py-3 border-b border-border">
            <h4 className="font-bold text-primary">PorteCV Medium</h4>
            <p className="text-xs text-muted-foreground">CV standards – design épuré</p>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-sm font-semibold text-muted-foreground">Pack</th>
                <th className="text-center px-6 py-3 text-sm font-semibold text-muted-foreground">Prix HT</th>
                <th className="text-right px-6 py-3"></th>
               </tr>
            </thead>
            <tbody>
              {mediumPacks.map((pack) => (
                <tr key={pack.name} className="border-b border-border last:border-b-0 hover:bg-muted/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-primary">{pack.name}</span>
                      <button className="text-info hover:text-info/80">
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="text-center px-6 py-4 font-semibold text-foreground">
                    {pack.priceFCFA.toLocaleString("fr-FR")} FCFA
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button
                      variant="default"
                      size="sm"
                      className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                      onClick={() => handleAddToCart(pack.name, pack.priceFCFA, pack.type)}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Ajouter
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Colonne Premium */}
        <div>
          <div className="bg-muted/30 px-6 py-3 border-b border-border">
            <h4 className="font-bold text-primary">PorteCV Premium</h4>
            <p className="text-xs text-muted-foreground">CV haut de gamme – animations, vidéo, badges</p>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-sm font-semibold text-muted-foreground">Pack</th>
                <th className="text-center px-6 py-3 text-sm font-semibold text-muted-foreground">Prix HT</th>
                <th className="text-right px-6 py-3"></th>
               </tr>
            </thead>
            <tbody>
              {premiumPacks.map((pack) => (
                <tr key={pack.name} className="border-b border-border last:border-b-0 hover:bg-muted/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-primary">{pack.name}</span>
                      <button className="text-info hover:text-info/80">
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="text-center px-6 py-4 font-semibold text-foreground">
                    {pack.priceFCFA.toLocaleString("fr-FR")} FCFA
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button
                      variant="default"
                      size="sm"
                      className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                      onClick={() => handleAddToCart(pack.name, pack.priceFCFA, pack.type)}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Ajouter
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paiement mobile */}
      <div className="px-6 py-4 bg-muted/50 border-t border-border">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Paiement mobile :
          </span>
          <div className="flex flex-wrap gap-3">
            {paymentMethods.map((method) => (
              <img
                key={method.name}
                src={method.logo}
                alt={method.name}
                className="h-8 w-auto object-contain"
                title={method.name}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVPackTable;