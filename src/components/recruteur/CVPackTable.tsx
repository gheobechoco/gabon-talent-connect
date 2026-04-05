import { Button } from "@/components/ui/button";
import { Info, ShoppingCart, CreditCard } from "lucide-react";
import airtelMoney from "@/assets/airtel-money.png";
import moovMoney from "@/assets/moov-money.png";

interface CVPack {
  name: string;
  priceFCFA: number;
  priceUSD: number;
  benefits: string[];
}

interface CVPackTableProps {
  packs: CVPack[];
  onAddToCart?: (packName: string) => void;
}

const CVPackTable = ({ packs, onAddToCart }: CVPackTableProps) => {
  // Uniquement les deux méthodes de paiement mobile gabonaises
  const paymentMethods = [
    { name: "Airtel Money", logo: airtelMoney },
    { name: "Moov Money", logo: moovMoney },
  ];

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-muted border-b border-border">
        <h3 className="font-semibold text-foreground">Nos packs CV</h3>
        <a
          href="#comment-ca-marche"
          className="text-primary hover:underline text-sm font-medium"
        >
          Comment ça marche ?
        </a>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground">
                Packs
              </th>
              <th className="text-center px-6 py-4 text-sm font-semibold text-muted-foreground">
                Prix HT
              </th>
              <th className="text-center px-6 py-4 text-sm font-semibold text-muted-foreground">
                Prix HT en USD
              </th>
              <th className="text-right px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {packs.map((pack, index) => (
              <tr
                key={index}
                className="border-b border-border last:border-b-0 hover:bg-muted/50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-primary">{pack.name}</span>
                    <button className="text-info hover:text-info/80 transition-colors">
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </td>
                <td className="text-center px-6 py-4 font-semibold text-foreground">
                  {pack.priceFCFA.toLocaleString("fr-FR")} FCFA
                </td>
                <td className="text-center px-6 py-4">
                  <span className="text-lg font-semibold text-foreground">
                    {Math.floor(pack.priceUSD)}
                  </span>
                  <sup className="text-xs text-muted-foreground">
                    {(pack.priceUSD % 1).toFixed(2).substring(2)}
                  </sup>
                  <span className="ml-1 text-foreground">USD</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="default"
                    size="sm"
                    className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                    onClick={() => onAddToCart?.(pack.name)}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Ajouter au panier
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment Methods – uniquement Airtel Money et Moov Money */}
      <div className="px-6 py-4 bg-muted/50 border-t border-border">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Paiement mobile :
          </span>
          <div className="flex flex-wrap gap-3">
            {paymentMethods.map((method, index) => (
              <img
                key={index}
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