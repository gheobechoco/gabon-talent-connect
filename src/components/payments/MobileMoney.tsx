/**
 * Moyens de paiement acceptés par PorteCV : uniquement le mobile money local.
 * Airtel Money (numéros 07…) et Moov Money, ex-Mobicash (numéros 06…).
 * L'identifiant stocké reste « mobicash » pour ne pas casser les paiements existants.
 */
import airtelMoneyLogo from "@/assets/payments/airtel-money.png";
import moovMoneyLogo from "@/assets/payments/moov-money.png";
import { cn } from "@/lib/utils";
import { PAYMENT_RECEIVERS } from "@/data/company";

export type MobileMoneyId = "airtel_money" | "mobicash";

export interface MobileMoneyMethod {
  id: MobileMoneyId;
  name: string;
  operator: string;
  prefixes: string[];
  hint: string;
  logo?: string;
}

export const MOBILE_MONEY: MobileMoneyMethod[] = [
  {
    id: "airtel_money",
    name: "Airtel Money",
    operator: "Airtel Gabon",
    prefixes: ["07"],
    hint: "Numéro Airtel commençant par 07",
    logo: airtelMoneyLogo,
  },
  {
    id: "mobicash",
    name: "Moov Money",
    operator: "Moov Africa Gabon Telecom",
    prefixes: ["06"],
    hint: "Numéro Moov commençant par 06",
    logo: moovMoneyLogo,
  },
];

/** Moyens proposés au paiement : seulement ceux qui ont un numéro de réception */
export const AVAILABLE_MOBILE_MONEY = MOBILE_MONEY.filter((m) => PAYMENT_RECEIVERS[m.id]);

/** Libellé d'un moyen de paiement stocké (« invoice » = facture ou bon de commande, payé par virement) */
export const paymentMethodLabel = (id?: string | null) =>
  MOBILE_MONEY.find((m) => m.id === id)?.name ??
  (id === "invoice" ? "Facture / virement" : id === "moov_money" ? "Moov Money" : id ? id.replace(/_/g, " ") : "—");

/** Normalise un numéro gabonais saisi (espaces, +241) en 9 chiffres locaux. */
export const normalizeGabonPhone = (raw: string) => raw.replace(/\D/g, "").replace(/^241/, "");

/** Vérifie qu'un numéro correspond à l'opérateur choisi. */
export const isValidMobileMoneyNumber = (id: MobileMoneyId, raw: string) => {
  const n = normalizeGabonPhone(raw);
  const method = MOBILE_MONEY.find((m) => m.id === id);
  if (!method) return false;
  const local = n.startsWith("0") ? n : `0${n}`;
  return /^0\d{8}$/.test(local) && method.prefixes.some((p) => local.startsWith(p));
};

/** Logo officiel de l'opérateur (Airtel Money ou Moov Money). */
export const MobileMoneyBadge = ({ id, className }: { id: MobileMoneyId; className?: string }) => {
  const m = MOBILE_MONEY.find((x) => x.id === id)!;
  return <img src={m.logo} alt={m.name} width={32} height={32} className={cn("h-8 w-8 rounded-md object-cover", className)} />;
};
