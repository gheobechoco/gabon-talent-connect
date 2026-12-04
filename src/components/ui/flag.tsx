/**
 * Drapeau de langue en SVG. Les émojis drapeaux (🇫🇷) s'affichent en lettres « FR » sous Windows :
 * ce composant dessine le vrai drapeau partout. Accepte un code langue (fr, en, es…),
 * un code pays (FR, GB, ES…), un nom (Français, Anglais…) ou un émoji drapeau.
 */
import { useId } from "react";
import { cn } from "@/lib/utils";

const ALIASES: Record<string, string> = {
  fr: "FR", français: "FR", francais: "FR", french: "FR",
  en: "GB", an: "GB", uk: "GB", anglais: "GB", english: "GB",
  es: "ES", espagnol: "ES", spanish: "ES",
  de: "DE", al: "DE", allemand: "DE", german: "DE",
  pt: "PT", portugais: "PT", portuguese: "PT",
  it: "IT", italien: "IT", italian: "IT",
  zh: "CN", ch: "CN", chinois: "CN", mandarin: "CN", chinese: "CN",
  ar: "SA", arabe: "SA", arabic: "SA",
  ga: "GA", gabon: "GA", fang: "GA", punu: "GA", nzebi: "GA", nzébi: "GA", teke: "GA", téké: "GA", myene: "GA", myènè: "GA",
};

/** 🇫🇷 → "FR" */
const fromEmoji = (s: string) => {
  const cps = [...s].map((c) => c.codePointAt(0) ?? 0).filter((n) => n >= 0x1f1e6 && n <= 0x1f1ff);
  return cps.length === 2 ? String.fromCharCode(...cps.map((n) => n - 0x1f1e6 + 65)) : "";
};

export const flagCountry = (value?: string | null) => {
  if (!value) return "";
  const emoji = fromEmoji(value);
  if (emoji) return emoji;
  const v = value.trim().toLowerCase();
  return ALIASES[v] ?? (v.length === 2 ? v.toUpperCase() : "");
};

const bands = (colors: string[], vertical: boolean) =>
  colors.map((c, i) => vertical
    ? <rect key={i} x={(60 / colors.length) * i} y={0} width={60 / colors.length + 0.5} height={40} fill={c} />
    : <rect key={i} x={0} y={(40 / colors.length) * i} width={60} height={40 / colors.length + 0.5} fill={c} />);

const UnionJack = () => {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <clipPath id={`t${id}`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${id})`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
};

const SIMPLE: Record<string, () => JSX.Element[]> = {
  FR: () => bands(["#002654", "#FFFFFF", "#CE1126"], true),
  IT: () => bands(["#009246", "#FFFFFF", "#CE2B37"], true),
  DE: () => bands(["#000000", "#DD0000", "#FFCE00"], false),
  GA: () => bands(["#009E60", "#FCD116", "#3A75C4"], false),
  ES: () => [
    <rect key="r" width="60" height="40" fill="#AA151B" />,
    <rect key="y" y="10" width="60" height="20" fill="#F1BF00" />,
  ],
  PT: () => [
    <rect key="g" width="24" height="40" fill="#046A38" />,
    <rect key="r" x="24" width="36" height="40" fill="#DA291C" />,
    <circle key="c" cx="24" cy="20" r="7" fill="#FFE900" />,
  ],
  CN: () => [
    <rect key="r" width="60" height="40" fill="#EE1C25" />,
    <polygon key="s" points="10,4 12.4,11 19.5,11 13.8,15.3 16,22.4 10,18 4,22.4 6.2,15.3 0.5,11 7.6,11" fill="#FFFF00" />,
  ],
  SA: () => [<rect key="g" width="60" height="40" fill="#006C35" />, <rect key="l" x="12" y="27" width="36" height="2.5" rx="1" fill="#FFFFFF" />],
};

interface FlagProps {
  /** Code langue, code pays, nom de langue ou émoji drapeau ; un tableau = premier reconnu */
  code?: string | null | (string | null | undefined)[];
  className?: string;
  /** Texte alternatif ; par défaut le drapeau est décoratif (le code est écrit à côté) */
  label?: string;
}

export function Flag({ code, className, label }: FlagProps) {
  const known = (c: string) => c === "GB" || c in SIMPLE;
  const country = (Array.isArray(code) ? code : [code]).map(flagCountry).find(known) ?? "";
  const Simple = SIMPLE[country];
  if (!Simple && country !== "GB") return null;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-block h-3 w-[18px] flex-none overflow-hidden rounded-[2px] align-[-1px] ring-1 ring-black/10", className)}
    >
      {country === "GB" ? <UnionJack /> : (
        <svg viewBox="0 0 60 40" preserveAspectRatio="none" className="h-full w-full">{Simple()}</svg>
      )}
    </span>
  );
}

export default Flag;
