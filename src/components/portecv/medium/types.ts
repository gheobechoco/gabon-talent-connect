/**
 * Modèle de données unique du PorteCV Medium.
 * Le même objet alimente l'aperçu en direct du wizard et la page publique,
 * ce qui garantit que les deux rendus sont identiques au modèle de référence.
 */

export interface MediumSkill {
  name: string;
  description?: string;
  score: number;
  niveau?: string;
  preuves?: Array<{ type: string; lieu: string }>;
}

export interface MediumDomain {
  id: string;
  name: string;
  percentage: number;
  count: number;
  competences: MediumSkill[];
  temoignages?: Array<{ nom: string; role: string; texte?: string }>;
}

export interface MediumLanguage {
  code: string;
  name: string;
  level: string;
  transcript?: string;
  audioUrl?: string;
}

export interface MediumExperience {
  company: string;
  role: string;
  period: string;
  location?: string;
  achievements: string[];
}

export interface MediumDocument {
  title: string;
  type: string;
  description: string;
  size?: string;
  badge: string;
  downloadUrl?: string;
}

export interface MediumData {
  hero: {
    name: string;
    title: string;
    tagline: string;
    searchLine?: string;
    description: string;
    photoUrl?: string;
    stats: { projects: number; skills: number };
    schoolName?: string;
    schoolLogoUrl?: string;
  };
  video: {
    videoUrl?: string;
    title?: string;
    subtitle?: string;
    languages: MediumLanguage[];
  };
  skills: {
    profile: { type: string; field: string; availability: string; level: number; experience: string };
    domains: MediumDomain[];
  };
  experiences: MediumExperience[];
  documents: MediumDocument[];
  contact: { title?: string; subtitle?: string; email?: string; whatsappNumber?: string; calendlyUrl?: string };
  footer: {
    name: string;
    description?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    developerCredit?: string;
  };
}

export const niveauFromScore = (score: number) =>
  score >= 100 ? "Certifié" : score >= 90 ? "Avancé" : score >= 75 ? "Autonome" : score >= 60 ? "Opérationnel" : "Débutant";
