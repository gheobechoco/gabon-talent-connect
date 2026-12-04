/** Aides d'affichage communes aux offres (liste, détail, alertes). */
type Tx = <T>(fr: T, en: T) => T;

const fmt = (n: number, locale: string) => new Intl.NumberFormat(locale).format(Math.round(n));

/** « 150 000 – 250 000 FCFA / mois » ; null si aucune rémunération n'est renseignée */
export const formatSalary = (
  min: number | null | undefined, max: number | null | undefined, period: string | null | undefined, tx: Tx, locale = "fr-FR",
) => {
  if (!min && !max) return null;
  const per = period === "stage" ? tx("/ stage", "/ internship") : period === "mission" ? tx("/ mission", "/ assignment") : tx("/ mois", "/ month");
  const range = min && max && max !== min ? `${fmt(min, locale)} – ${fmt(max, locale)}` : fmt((min || max)!, locale);
  return `${range} FCFA ${per}`;
};

/** « il y a 3 j » / « 3 days ago » */
export const timeAgo = (iso: string | null | undefined, tx: Tx) => {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return tx("aujourd'hui", "today");
  if (days === 1) return tx("hier", "yesterday");
  if (days < 30) return tx(`il y a ${days} j`, `${days} days ago`);
  const months = Math.floor(days / 30);
  return tx(`il y a ${months} mois`, `${months} month${months > 1 ? "s" : ""} ago`);
};

/** Compare sans accents ni casse (« Électricité » ≈ « electricite ») */
export const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Lien de partage WhatsApp (léger, fonctionne sans l'application installée) */
export const whatsappShareUrl = (text: string, url: string) => `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;

export const CONTRACT_TYPES = ["Stage", "Alternance", "CDI", "CDD", "Freelance", "Job étudiant"] as const;

export const contractLabel = (c: string | null | undefined, tx: Tx) => {
  const en: Record<string, string> = { Stage: "Internship", Alternance: "Work-study", CDI: "Permanent", CDD: "Fixed-term", Freelance: "Freelance", "Job étudiant": "Student job" };
  return c ? tx(c, en[c] ?? c) : "";
};
