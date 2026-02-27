// Complete Portfolio Data Structure for PorteCV Premium Wizard

export interface PortfolioData {
  // SECTION 1: Hero
  hero: {
    name: string;
    title: string;
    tagline: string;
    isFreelance: boolean;
    roles: string[];
    searchTypes: string[];
    projectsCount: number;
    skillsCount: number;
    description: string;
    photo?: string;
  };

  // SECTION 2: VideoAndLanguage
  video: {
    url: string;
    transcript: string;
    title: string;        // "Ma Présentation en Vidéo"
    subtitle: string;     // "Découvrez mon parcours et mes ambitions"
  };

  languages: Array<{
    code: string;
    name: string;
    flag: string;         // "🇫🇷", "🇬🇧", etc.
    level: string;        // "C2 - Natif", "B2 - Avancé", etc.
    audioUrl?: string;    // URL audio optionnelle
    isNative: boolean;
  }>;

  // SECTION 3: Skills
  digitalSkills: {
    officeSuite: Array<{
      name: string;
      description: string;
      percentage: number;
    }>;
    managementTools: Array<{
      name: string;
      description: string;
      percentage: number;
    }>;
  };

  experiences: Array<{
    company: string;      // "Restaurant Chez Maman Gabonaise"
    position: string;     // "Serveur & Gestion de Salle"
    period: string;       // "Étés 2022-2023"
    imageUrl?: string;    // URL image optionnelle
    skills: Array<{
      name: string;       // "Gestion de Flux Clients"
      percentage: number; // 90
    }>;
    result: string;       // "+15% de pourboires"
  }>;

  // SECTION 4: Documents
  documents: Array<{
    title: string;        // "Curriculum Vitae"
    type: string;         // "CV", "Certificat", "Diplôme"
    description: string;  // "CV complet avec parcours académique et projets"
    size: string;         // "245 KB"
    badge: string;        // "Mis à jour", "Nouveau", "Premium"
    color: string;        // Tailwind gradient: "from-accent to-accent-light"
    file?: File;          // Fichier uploadé
    fileUrl?: string;     // URL du fichier (si stocké)
  }>;

  // SECTION 5: Appointment
  appointment: {
    title: string;        // "Prêt à Me Rencontrer ?"
    subtitle: string;     // "Planifiez un entretien directement..."
    notificationEmail: string; // "contact@example.com"
    calendlyUrl: string;  // Lien Calendly
    showNotifications: boolean;
  };

  // SECTION 6: Footer
  footer: {
    description: string;  // "Étudiant passionné transformant..."
    email: string;
    phone: string;
    location: string;
    linkedinUrl?: string;
    whatsappUrl?: string;
    twitterUrl?: string;
    githubUrl?: string;
    developerCredit: string; // "Développé par Geoff MOUELET"
  };

  // Metadata
  metadata: {
    createdAt: string;
    updatedAt: string;
    version: string;
    locale: 'fr' | 'en';
  };
}

// Default empty portfolio
export const DEFAULT_PORTFOLIO: PortfolioData = {
  hero: {
    name: "",
    title: "",
    tagline: "",
    isFreelance: false,
    roles: [],
    searchTypes: [],
    projectsCount: 0,
    skillsCount: 0,
    description: "",
  },
  video: {
    url: "",
    transcript: "",
    title: "Ma Présentation en Vidéo",
    subtitle: "Découvrez mon parcours et mes ambitions",
  },
  languages: [
    {
      code: "fr",
      name: "Français",
      flag: "🇫🇷",
      level: "C2 - Natif",
      isNative: true,
    }
  ],
  digitalSkills: {
    officeSuite: [],
    managementTools: [],
  },
  experiences: [],
  documents: [],
  appointment: {
    title: "Prêt à Me Rencontrer ?",
    subtitle: "Planifiez un entretien directement depuis mon portfolio",
    notificationEmail: "",
    calendlyUrl: "",
    showNotifications: true,
  },
  footer: {
    description: "",
    email: "",
    phone: "",
    location: "",
    developerCredit: "Développé par Gabon Talent Connect",
  },
  metadata: {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: "1.0",
    locale: "fr",
  }
};
