/**
 * Moyens de paiement acceptés par PorteCV : uniquement le mobile money local.
 * Airtel Money (numéros 07 / 077 / 074…) et Mobicash (numéros 06 / 066 / 062…).
 */
import airtelMoneyLogo from "@/assets/payments/airtel-money.png";
import { cn } from "@/lib/utils";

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
    name: "Mobicash",
    operator: "Moov Africa Gabon Telecom",
    prefixes: ["06"],
    hint: "Numéro Moov commençant par 06",
  },
];

export const paymentMethodLabel = (id?: string | null) =>
  MOBILE_MONEY.find((m) => m.id === id)?.name ??
  (id === "moov_money" ? "Mobicash" : id ? id.replace(/_/g, " ") : "—");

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

/** Petit logo : image pour Airtel Money, marque typographique pour Mobicash. */
export const MobileMoneyBadge = ({ id, className }: { id: MobileMoneyId; className?: string }) => {
  const m = MOBILE_MONEY.find((x) => x.id === id)!;
  if (m.logo) {
    return <img src={m.logo} alt={m.name} className={cn("h-8 w-auto rounded bg-white object-contain p-1", className)} />;
  }
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center rounded bg-[#0057a8] px-2 text-xs font-extrabold tracking-tight text-white",
        className,
      )}
      aria-label={m.name}
    >
      mobi<span className="text-[#ffb400]">cash</span>
    </span>
  );
};
