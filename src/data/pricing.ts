/**
 * Grille tarifaire publique de PorteCV (en FCFA).
 * Source : offres de l'espace recruteur (annonces et packs CV).
 * Les forfaits école sont établis sur devis.
 */

export type Audience = "etudiants" | "recruteurs" | "ecoles";

export interface Plan {
  id: string;
  audience: Audience;
  name: string;
  tagline: string;
  /** null = sur devis */
  priceFCFA: number | null;
  unit: string;
  highlight?: boolean;
  cta: { label: string; to: string };
  /** Article ajouté au panier (recruteurs) */
  cart?: { type: "job_posting" | "cv_pack"; name: string };
  features: string[];
}

export const PLANS: Plan[] = [
  // Étudiants
  {
    id: "etudiant-gratuit",
    audience: "etudiants",
    name: "PorteCV Étudiant",
    tagline: "Tout ce qu'il faut pour être repéré",
    priceFCFA: 0,
    unit: "pour toujours",
    highlight: true,
    cta: { label: "Créer mon PorteCV", to: "/student/portecv/select" },
    features: [
      "Modèle Medium ou Premium",
      "Vidéo de présentation et langues à l'oral",
      "Compétences scorées avec preuves",
      "Demande de certification à votre école",
      "Lien unique et QR code",
      "Candidatures aux offres d'emploi",
      "Prise de rendez-vous et WhatsApp",
    ],
  },
  // Recruteurs : annonces
  {
    id: "annonce-basic",
    audience: "recruteurs",
    name: "Annonce Basic",
    tagline: "Pour tester la plateforme",
    priceFCFA: 0,
    unit: "par annonce",
    cta: { label: "Publier gratuitement", to: "/recruiter/post-job" },
    features: [
      "Logo sur votre annonce",
      "Alerte e-mail à chaque candidature",
      "Candidatures de profils non inscrits",
    ],
  },
  {
    id: "annonce-premium",
    audience: "recruteurs",
    name: "Annonce Premium",
    tagline: "Deux fois plus de candidatures",
    priceFCFA: 50000,
    unit: "par annonce",
    highlight: true,
    cta: { label: "Ajouter au panier", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "1 annonce Premium" },
    features: [
      "Tout Basic, plus :",
      "Accompagnement pendant la diffusion",
      "Multidiffusion de l'annonce",
      "Envoi aux candidats en veille",
      "Remontée en tête de liste",
      "Filtres de gestion des candidatures",
    ],
  },
  {
    id: "annonces-illimitees",
    audience: "recruteurs",
    name: "Annonces illimitées",
    tagline: "Pour les équipes qui recrutent souvent",
    priceFCFA: 95000,
    unit: "forfait",
    cta: { label: "Ajouter au panier", to: "/espace-recruteur" },
    cart: { type: "job_posting", name: "Annonces illimitées" },
    features: ["Toutes les options Premium", "Nombre d'annonces illimité", "Support prioritaire"],
  },
  // Écoles
  {
    id: "ecole-partenaire",
    audience: "ecoles",
    name: "École partenaire",
    tagline: "Certifiez et valorisez vos étudiants",
    priceFCFA: null,
    unit: "forfait annuel sur devis",
    highlight: true,
    cta: { label: "Demander un devis", to: "/devenir-partenaire" },
    features: [
      "Tableau de bord école",
      "Import des étudiants par CSV",
      "Validation des compétences et badge école",
      "Statistiques de suivi",
      "Comptes pour votre équipe pédagogique",
      "Mise en avant sur la page Écoles partenaires",
    ],
  },
];

export interface CvPack {
  name: string;
  count: number;
  priceFCFA: number;
  benefits: string[];
}

export const CV_PACKS: CvPack[] = [
  { name: "20 CV", count: 20, priceFCFA: 70000, benefits: ["Accès à 20 PorteCV complets", "Contact direct"] },
  { name: "50 CV", count: 50, priceFCFA: 140000, benefits: ["Matching personnalisé", "Support prioritaire"] },
  { name: "100 CV", count: 100, priceFCFA: 210000, benefits: ["Statistiques avancées", "Export des données"] },
];

/** Tableau comparatif recruteurs */
export const RECRUITER_COMPARISON: Array<{ feature: string; values: [boolean | string, boolean | string, boolean | string] }> = [
  { feature: "Logo sur l'annonce", values: [true, true, true] },
  { feature: "Alerte e-mail des candidatures", values: [true, true, true] },
  { feature: "Candidatures de profils non inscrits", values: [true, true, true] },
  { feature: "Accompagnement pendant la diffusion", values: [false, true, true] },
  { feature: "Multidiffusion", values: [false, true, true] },
  { feature: "Envoi aux candidats en veille", values: [false, true, true] },
  { feature: "Remontée en tête de liste", values: [false, true, true] },
  { feature: "Filtres de gestion des candidatures", values: [false, true, true] },
  { feature: "Nombre d'annonces", values: ["1", "1", "Illimité"] },
];

export const formatFCFA = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
