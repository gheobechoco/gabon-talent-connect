/**
 * Identité de l'éditeur de PorteCV : UNE seule source pour les mentions légales, les CGV,
 * la page Contact et les factures.
 *
 * Règle : ne jamais inventer une valeur. Un champ à `null` n'est pas affiché.
 * À compléter dès que la société est immatriculée (RCCM, NIF, forme, capital).
 */
export const COMPANY = {
  brand: "PorteCV",
  /** Raison sociale exacte, telle qu'inscrite au RCCM */
  legalName: null as string | null,
  /** Forme juridique (ex. « SARL ») */
  legalForm: null as string | null,
  /** Capital social, en FCFA */
  capitalFCFA: null as number | null,
  /** Numéro RCCM */
  rccm: null as string | null,
  /** Numéro d'identification fiscale */
  nif: null as string | null,
  /** Nom du responsable de la publication */
  publicationDirector: null as string | null,
  city: "Port-Gentil",
  country: "Gabon",
  email: "contact@portecv.ga",
  /** Téléphone et WhatsApp de contact */
  phoneDisplay: "+241 077 65 76 35",
  phoneE164: "+241077657635",
  whatsapp: "241077657635",
} as const;

/** Vrai tant que la société n'a pas encore ses numéros officiels */
export const COMPANY_REGISTRATION_PENDING = !COMPANY.rccm || !COMPANY.nif;

/**
 * Paiement par transfert Mobile Money vers le numéro de PorteCV, vérifié par l'équipe.
 * Un moyen de paiement n'est proposé que s'il a un numéro de réception.
 */
export const PAYMENT_RECEIVERS: Partial<Record<"airtel_money" | "mobicash", { number: string; display: string }>> = {
  airtel_money: { number: "077657635", display: "077 65 76 35" },
  // mobicash: { number: "06XXXXXXX", display: "06 XX XX XX" }, // à ajouter quand un numéro Moov Money existe
};

/** Délai annoncé pour la vérification manuelle d'un paiement */
export const PAYMENT_REVIEW_DELAY_FR = "sous 24 h ouvrées";
export const PAYMENT_REVIEW_DELAY_EN = "within 1 business day";
