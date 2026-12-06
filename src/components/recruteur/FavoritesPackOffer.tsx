/**
 * « Débloquer mes favoris » : l'offre de packs calculée sur la liste de favoris du recruteur.
 * Affichée au moment où sa sélection dépasse ses crédits (CVthèque, page Favoris), jamais avant.
 * Calcul : src/lib/packOffer.ts. Le prix facturé reste celui du catalogue serveur.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTx } from "@/contexts/LanguageContext";
import { useCart } from "@/hooks/useCart";
import { bestPackOffer } from "@/lib/packOffer";
import { formatFCFA } from "@/data/pricing";
import { cn } from "@/lib/utils";

interface Props {
  /** Favoris certifiés pas encore ouverts */
  lockedCertified: number;
  /** Crédits disponibles (null = inconnu : on ne retire rien) */
  creditsLeft: number | null;
  compact?: boolean;
  className?: string;
}

const FavoritesPackOffer = ({ lockedCertified, creditsLeft, compact = false, className }: Props) => {
  const tx = useTx();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [busy, setBusy] = useState(false);

  const needed = Math.max(0, lockedCertified - (creditsLeft ?? 0));
  const offer = bestPackOffer(needed);
  if (!offer) return null;

  const what = offer.lines
    .map((l) => tx(`${l.quantity > 1 ? `${l.quantity} × ` : ""}pack de ${l.count}`, `${l.quantity > 1 ? `${l.quantity} × ` : ""}${l.count}-pack`))
    .join(" + ");

  const add = async () => {
    setBusy(true);
    let ok = true;
    for (const l of offer.lines) {
      ok = (await addToCart("cv_pack", l.cartName, l.priceFCFA, l.quantity, undefined, l.code)) && ok;
      if (!ok) break;
    }
    setBusy(false);
    if (ok) navigate("/checkout");
  };

  // Comparaison honnête avec les seuls packs de 5 (économie réelle ou profils en plus au même prix)
  const compare = offer.smallPacks
    ? offer.smallPacks.priceFCFA > offer.totalFCFA
      ? tx(`${formatFCFA(offer.smallPacks.priceFCFA - offer.totalFCFA)} de moins qu'en packs de ${offer.smallPacks.count}.`, `${formatFCFA(offer.smallPacks.priceFCFA - offer.totalFCFA)} less than with ${offer.smallPacks.count}-packs.`)
      : offer.smallPacks.priceFCFA === offer.totalFCFA && offer.credits > offer.smallPacks.credits
        ? tx(`Même prix que ${offer.smallPacks.quantity} packs de ${offer.smallPacks.count}, avec ${offer.credits - offer.smallPacks.credits} profils de plus.`, `Same price as ${offer.smallPacks.quantity} ${offer.smallPacks.count}-packs, with ${offer.credits - offer.smallPacks.credits} more profiles.`)
        : null
    : null;

  return (
    <div className={cn("rounded-lg border border-primary/40 bg-primary/5", compact ? "p-3" : "p-5", className)}>
      <div className={cn("flex gap-3", compact ? "flex-wrap items-center justify-between" : "flex-col sm:flex-row sm:items-center sm:justify-between")}>
        <div className="min-w-0">
          <p className={cn("font-semibold", compact && "text-sm")}>
            {tx(
              `${lockedCertified} favori${lockedCertified > 1 ? "s" : ""} certifié${lockedCertified > 1 ? "s" : ""} à ouvrir`,
              `${lockedCertified} certified saved profile${lockedCertified > 1 ? "s" : ""} to open`,
            )}
            {creditsLeft ? tx(` · ${creditsLeft} crédit${creditsLeft > 1 ? "s" : ""} déjà disponible${creditsLeft > 1 ? "s" : ""}`, ` · ${creditsLeft} credit${creditsLeft > 1 ? "s" : ""} already available`) : ""}
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="tabular-nums">
              {tx(`${what} : ${formatFCFA(offer.totalFCFA)} HT`, `${what}: ${formatFCFA(offer.totalFCFA)} excl. tax`)}
            </span>
            {offer.leftover > 0 && tx(
              ` · il vous restera ${offer.leftover} crédit${offer.leftover > 1 ? "s" : ""}, sans date d'expiration`,
              ` · ${offer.leftover} credit${offer.leftover > 1 ? "s" : ""} left over, never expiring`,
            )}
          </p>
          {compare && !compact && <p className="mt-1 text-sm font-medium text-primary tabular-nums">{compare}</p>}
        </div>
        <Button size="sm" onClick={add} disabled={busy} className="flex-none">
          {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Unlock className="mr-1.5 h-4 w-4" />}
          {tx("Débloquer mes favoris", "Unlock my saved profiles")}
        </Button>
      </div>
      {!compact && (
        <p className="mt-3 text-xs text-muted-foreground">
          {tx(
            "Seuls les profils certifiés par une école consomment un crédit, une seule fois. Remboursé sur demande sous 14 jours si non utilisé.",
            "Only school-certified profiles use a credit, once. Refunded on request within 14 days if unused.",
          )}
        </p>
      )}
    </div>
  );
};

export default FavoritesPackOffer;
