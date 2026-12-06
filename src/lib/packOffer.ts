/**
 * Offre « Débloquer mes favoris » : quel(s) pack(s) proposer quand le nombre de profils à ouvrir
 * ne tombe pas juste sur la taille d'un pack (5 ou 20).
 *
 * Règles (voir docs/ANALYSE_FAVORIS_PACKS_PVIT.md) :
 * 1. On ne compte que les favoris certifiés et pas encore ouverts : un profil non certifié, ou déjà ouvert,
 *    ne coûte rien. On retire les crédits déjà disponibles.
 * 2. On propose la combinaison la moins chère qui couvre ce besoin. À prix égal, celle qui donne le plus
 *    de crédits (exemple : 15 profils → 3 packs de 5 = 60 000 = 1 pack de 20 : on propose le pack de 20,
 *    soit 5 profils de plus pour le même prix).
 * 3. Les crédits restants ne sont jamais perdus (pas d'expiration) : on les affiche, sans prix « à l'unité ».
 * Prix indicatifs (src/data/pricing.ts) : le prix facturé reste celui du catalogue serveur.
 */
import { CV_PACKS } from "@/data/pricing";
import type { CatalogCode } from "@/lib/payments";

export interface PackLine {
  code: CatalogCode;
  cartName: string;
  count: number;
  priceFCFA: number;
  quantity: number;
}

export interface PackOffer {
  /** Profils à ouvrir non couverts par les crédits actuels */
  needed: number;
  lines: PackLine[];
  totalFCFA: number;
  credits: number;
  /** Crédits qui resteront après avoir ouvert les profils demandés */
  leftover: number;
  /** Même besoin en petits packs uniquement (pour montrer l'économie ou les crédits en plus), si différent */
  smallPacks: { quantity: number; count: number; priceFCFA: number; credits: number } | null;
}

type Pack = { code: CatalogCode; cartName: string; count: number; priceFCFA: number };

const PACKS: Pack[] = CV_PACKS.map((p) => ({ code: p.code as CatalogCode, cartName: p.cartName, count: p.count, priceFCFA: p.priceFCFA }));

/** Combinaison la moins chère couvrant `needed` profils ; à prix égal, le plus de crédits. */
export function bestPackOffer(needed: number, packs: Pack[] = PACKS): PackOffer | null {
  if (needed <= 0 || packs.length === 0) return null;
  const sorted = [...packs].sort((a, b) => b.count - a.count);
  const big = sorted[0];
  let best: { qty: number[]; price: number; credits: number } | null = null;

  // Recherche exhaustive : au plus ceil(needed / plus petit pack) exemplaires de chaque pack (2 tailles aujourd'hui)
  const maxBig = Math.ceil(needed / big.count);
  for (let nb = 0; nb <= maxBig; nb++) {
    const rest = Math.max(0, needed - nb * big.count);
    const qty = [nb];
    let price = nb * big.priceFCFA;
    let credits = nb * big.count;
    for (const p of sorted.slice(1)) {
      const n = Math.ceil(rest / p.count);
      qty.push(n);
      price += n * p.priceFCFA;
      credits += n * p.count;
      break; // une seule taille complémentaire suffit avec 2 tailles de packs
    }
    if (credits < needed) continue;
    if (!best || price < best.price || (price === best.price && credits > best.credits)) best = { qty, price, credits };
  }
  if (!best) return null;

  const lines = sorted
    .map((p, i) => ({ ...p, quantity: best!.qty[i] ?? 0 }))
    .filter((l) => l.quantity > 0);
  const small = sorted[sorted.length - 1];
  const smallQty = Math.ceil(needed / small.count);
  const smallAlt = { quantity: smallQty, count: small.count, priceFCFA: smallQty * small.priceFCFA, credits: smallQty * small.count };
  const differs = lines.length !== 1 || lines[0].code !== small.code;
  return {
    needed,
    lines,
    totalFCFA: best.price,
    credits: best.credits,
    leftover: best.credits - needed,
    smallPacks: differs ? smallAlt : null,
  };
}
