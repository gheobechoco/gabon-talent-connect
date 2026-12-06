/**
 * Grille tarifaire publique de PorteCV (en FCFA, hors taxes ; TVA 18 % ajoutée au paiement).
 * Source de vérité des prix facturés : la table price_catalog
 * (supabase/migrations/20261207090000_market_fit.sql). Les montants ci-dessous doivent rester identiques.
 * Les prix sont des hypothèses à tester (reports/Étude de marché PorteCV Gabon.md).
 */

import type { Language } from "@/contexts/LanguageContext";
import type { CatalogCode } from "@/lib/payments";

export type Audience = "etudiants" | "recruteurs" | "ecoles";

export interface Plan {
  id: string;
  audience: Audience;
  name: string;
  tagline: string;
  /** null = prix affiché par `priceLabel` */
  priceFCFA: number | null;
  /** Texte à la place du prix quand priceFCFA est null (ex. « Pilote gratuit ») */
  priceLabel?: string;
  unit: string;
  highlight?: boolean;
  cta: { label: string; to: string };
  /** Article ajouté au panier (recruteurs) ; `code` = code du catalogue serveur */
  cart?: { type: "job_posting" | "cv_pack"; name: string; code: CatalogCode };
  features: string[];
}

export const PLANS: Plan[] = [
  // Étudiants
  {
    id: "etudiant-gratuit",
    audience: "etudiants",
    name: "PorteCV Étudiant",
    tagline: "Gratuit, sans option payante",
    priceFCFA: 0,
    unit: "pour toujours",
    highlight: true,
    cta: { label: "Créer mon PorteCV", to: "/student/portecv/select" },
    features: [
      "Certification de votre parcours par votre école",
      "QR code de vérification sur votre CV",
      "Lien unique à partager sur WhatsApp et LinkedIn",
      "Compétences avec preuves",
      "Candidatures aux offres de stage et d'emploi",
      "Vidéo de présentation facultative",
    ],
  },
  // Recruteurs : annonces
  {
    id: "annonce-basic",
    audience: "recruteurs",
    name: "Annonce Basic",
    tagline: "Annonce de stage gratuite",
    priceFCFA: 0,
    unit: "par annonce",
    cta: { label: "Publier gratuitement", to: "/recruiter/post-job" },
    features: [
      "En ligne 60 jours",
      "Logo de votre entreprise sur l'annonce",
      "Alerte e-mail à chaque candidature",
      "Envoi aux candidats qui ont créé une alerte emploi",
    ],
  },
  {
    id: "annonce-premium",
    audience: "recruteurs",
    name: "Annonce Premium",
    tagline: "Pour une annonce mise en avant",
    priceFCFA: 25000,
    unit: "par annonce",
    highlight: true,
    cta: { label: "Ajouter au panier", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "1 annonce Premium", code: "annonce_premium" },
    features: [
      "En ligne 60 jours",
      "Tout Basic, plus :",
      "Remontée en tête de liste",
    ],
  },
  {
    id: "annonces-illimitees",
    audience: "recruteurs",
    name: "Annonces illimitées",
    tagline: "12 mois pour 95 000 FCFA HT",
    priceFCFA: 95000,
    unit: "pour 12 mois",
    cta: { label: "Ajouter au panier", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "Annonces illimitées", code: "annonces_illimitees" },
    features: [
      "Annonces Premium illimitées pendant 12 mois",
      "Convention de stage numérique incluse",
      "Registre des stagiaires et apprentis (quota de 5 %)",
      "Réponse WhatsApp prioritaire",
    ],
  },
  // Écoles
  {
    id: "ecole-partenaire",
    audience: "ecoles",
    name: "École partenaire",
    tagline: "Certifiez vos étudiants et suivez leur insertion",
    priceFCFA: null,
    priceLabel: "Pilote gratuit",
    unit: "pour une promotion, puis à partir de 150 000 FCFA HT par an",
    highlight: true,
    cta: { label: "Demander un pilote", to: "/devenir-partenaire" },
    features: [
      "Pilote gratuit pour une promotion",
      "Tableau de bord école",
      "Import des étudiants par CSV",
      "Validation des compétences et badge école",
      "Conventions de stage signées en ligne",
      "Comptes pour votre équipe pédagogique",
    ],
  },
];

/** Forfait annuel école selon l'effectif : tarifs indicatifs, fixés avec les écoles pilotes */
export interface SchoolTier { label: string; priceFCFA: number }

export const SCHOOL_TIERS: SchoolTier[] = [
  { label: "Jusqu'à 300 étudiants", priceFCFA: 150000 },
  { label: "Jusqu'à 1 000 étudiants", priceFCFA: 400000 },
  { label: "Au-delà de 1 000 étudiants", priceFCFA: 900000 },
];

export const SCHOOL_TIERS_EN: SchoolTier[] = [
  { label: "Up to 300 students", priceFCFA: 150000 },
  { label: "Up to 1,000 students", priceFCFA: 400000 },
  { label: "More than 1,000 students", priceFCFA: 900000 },
];

export interface CvPack {
  /** Nom affiché */
  name: string;
  /** Nom envoyé au panier (reste en français, identique au catalogue serveur) */
  cartName: string;
  code: CatalogCode;
  count: number;
  priceFCFA: number;
  benefits: string[];
}

/** Règles réelles des crédits (my_credits, cv_unlocks) */
const PACK_TERMS = ["Crédits sans date d'expiration", "Un profil déjà ouvert n'est jamais recompté"];
const PACK_TERMS_EN = ["Credits never expire", "A profile you already opened is never counted again"];

/** Packs de profils certifiés (remplacent les anciens packs 20, 50 et 100 CV, retirés de la vente) */
export const CV_PACKS: CvPack[] = [
  { name: "5 profils certifiés", cartName: "Pack 5 profils certifiés", code: "pack_certifie_5", count: 5, priceFCFA: 20000, benefits: ["5 PorteCV complets, avec coordonnées", ...PACK_TERMS] },
  { name: "20 profils certifiés", cartName: "Pack 20 profils certifiés", code: "pack_certifie_20", count: 20, priceFCFA: 60000, benefits: ["20 PorteCV complets, avec coordonnées", ...PACK_TERMS] },
];

/** Tableau comparatif recruteurs */
export const RECRUITER_COMPARISON: Array<{ feature: string; values: [boolean | string, boolean | string, boolean | string] }> = [
  { feature: "Prix HT", values: ["Gratuit", "25 000 FCFA", "95 000 FCFA"] },
  { feature: "Logo sur l'annonce", values: [true, true, true] },
  { feature: "Alerte e-mail des candidatures", values: [true, true, true] },
  { feature: "Envoi aux candidats en alerte emploi", values: [true, true, true] },
  { feature: "Remontée en tête de liste", values: [false, true, true] },
  { feature: "Convention de stage numérique", values: [false, false, true] },
  { feature: "Registre des stagiaires et apprentis (quota de 5 %)", values: [false, false, true] },
  { feature: "Nombre d'annonces", values: ["1", "1", "Illimité"] },
  { feature: "Durée", values: ["60 jours", "60 jours", "12 mois"] },
];

export const formatFCFA = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

/* ─────────────── English versions (display only; cart names stay French) ─────────────── */

export const PLANS_EN: Plan[] = [
  {
    id: "etudiant-gratuit",
    audience: "etudiants",
    name: "PorteCV Student",
    tagline: "Free, with no paid option",
    priceFCFA: 0,
    unit: "forever",
    highlight: true,
    cta: { label: "Create my PorteCV", to: "/student/portecv/select" },
    features: [
      "Your record certified by your school",
      "Verification QR code on your CV",
      "Unique link to share on WhatsApp and LinkedIn",
      "Skills backed by proof",
      "Applications to internships and jobs",
      "Optional intro video",
    ],
  },
  {
    id: "annonce-basic",
    audience: "recruteurs",
    name: "Basic Listing",
    tagline: "Free internship listing",
    priceFCFA: 0,
    unit: "per listing",
    cta: { label: "Post for free", to: "/recruiter/post-job" },
    features: [
      "Online for 60 days",
      "Your company logo on the listing",
      "Email alert for every application",
      "Sent to candidates who set up a job alert",
    ],
  },
  {
    id: "annonce-premium",
    audience: "recruteurs",
    name: "Premium Listing",
    tagline: "For a featured listing",
    priceFCFA: 25000,
    unit: "per listing",
    highlight: true,
    cta: { label: "Add to cart", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "1 annonce Premium", code: "annonce_premium" },
    features: [
      "Online for 60 days",
      "Everything in Basic, plus:",
      "Bumped to the top of the list",
    ],
  },
  {
    id: "annonces-illimitees",
    audience: "recruteurs",
    name: "Unlimited Listings",
    tagline: "12 months for 95,000 FCFA excl. tax",
    priceFCFA: 95000,
    unit: "for 12 months",
    cta: { label: "Add to cart", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "Annonces illimitées", code: "annonces_illimitees" },
    features: [
      "Unlimited Premium listings for 12 months",
      "Digital internship agreement included",
      "Register of interns and apprentices (5% quota)",
      "Priority WhatsApp replies",
    ],
  },
  {
    id: "ecole-partenaire",
    audience: "ecoles",
    name: "Partner School",
    tagline: "Certify your students and track their placement",
    priceFCFA: null,
    priceLabel: "Free pilot",
    unit: "for one graduating class, then from 150,000 FCFA excl. tax per year",
    highlight: true,
    cta: { label: "Request a pilot", to: "/devenir-partenaire" },
    features: [
      "Free pilot for one graduating class",
      "School dashboard",
      "Student import via CSV",
      "Skills validation and school badge",
      "Internship agreements signed online",
      "Accounts for your teaching team",
    ],
  },
];

export const CV_PACKS_EN: CvPack[] = [
  { name: "5 certified profiles", cartName: "Pack 5 profils certifiés", code: "pack_certifie_5", count: 5, priceFCFA: 20000, benefits: ["5 full PorteCVs, with contact details", ...PACK_TERMS_EN] },
  { name: "20 certified profiles", cartName: "Pack 20 profils certifiés", code: "pack_certifie_20", count: 20, priceFCFA: 60000, benefits: ["20 full PorteCVs, with contact details", ...PACK_TERMS_EN] },
];

export const RECRUITER_COMPARISON_EN: typeof RECRUITER_COMPARISON = [
  { feature: "Price excl. tax", values: ["Free", "25,000 FCFA", "95,000 FCFA"] },
  { feature: "Logo on the listing", values: [true, true, true] },
  { feature: "Email alert for applications", values: [true, true, true] },
  { feature: "Sent to candidates with a job alert", values: [true, true, true] },
  { feature: "Bumped to the top of the list", values: [false, true, true] },
  { feature: "Digital internship agreement", values: [false, false, true] },
  { feature: "Register of interns and apprentices (5% quota)", values: [false, false, true] },
  { feature: "Number of listings", values: ["1", "1", "Unlimited"] },
  { feature: "Duration", values: ["60 days", "60 days", "12 months"] },
];

export const getPlans = (lang: Language) => (lang === "en" ? PLANS_EN : PLANS);
export const getCvPacks = (lang: Language) => (lang === "en" ? CV_PACKS_EN : CV_PACKS);
export const getSchoolTiers = (lang: Language) => (lang === "en" ? SCHOOL_TIERS_EN : SCHOOL_TIERS);
export const getRecruiterComparison = (lang: Language) => (lang === "en" ? RECRUITER_COMPARISON_EN : RECRUITER_COMPARISON);
