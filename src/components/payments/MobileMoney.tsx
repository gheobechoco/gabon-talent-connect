/**
 * Moyens de paiement acceptés par PorteCV : Airtel Money et Moov Money, rien d'autre
 * (ni carte bancaire, ni virement, ni espèces). Moov Money s'ouvre dès qu'il a un numéro de réception.
 * Airtel Money (numéros 07…) et Moov Money, ex-Mobicash (numéros 06…).
 * L'identifiant stocké reste « mobicash » pour ne pas casser les paiements existants.
 */
import airtelMoneyLogo from "@/assets/payments/airtel-money.png";
import moovMoneyLogo from "@/assets/payments/moov-money.png";
import { cn } from "@/lib/utils";
import { useTx } from "@/contexts/LanguageContext";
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

/** Moyen ouvert au paiement (numéro de réception renseigné dans src/data/company.ts) */
export const isMobileMoneyAvailable = (id: MobileMoneyId) => !!PAYMENT_RECEIVERS[id];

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

/** Les deux moyens de paiement acceptés, avec leur logo. Un moyen pas encore ouvert est grisé, « Bientôt disponible ». */
export const PaymentLogos = ({ className }: { className?: string }) => {
  const tx = useTx();
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-3", className)} aria-label={tx("Moyens de paiement acceptés", "Accepted payment methods")}>
      {MOBILE_MONEY.map((m) => {
        const on = isMobileMoneyAvailable(m.id);
        return (
          <li key={m.id} className="flex items-center gap-2.5">
            <MobileMoneyBadge id={m.id} className={cn("h-10 w-10", !on && "opacity-50 grayscale")} />
            <span className="text-sm leading-tight">
              <span className={cn("block font-medium", !on && "text-muted-foreground")}>{m.name}</span>
              <span className="block text-xs text-muted-foreground">{on ? tx("Disponible", "Available") : tx("Bientôt disponible", "Coming soon")}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};
