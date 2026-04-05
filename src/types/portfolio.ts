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
    photoUrl?: string;
  };

  // SECTION 2: VideoAndLanguage
  video: {
    url: string;
    transcript: string;
    title: string;
    subtitle: string;
  };

  languages: Language[];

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

  experiences: Experience[];

  // SECTION 4: Documents
  documents: Document[];

  // SECTION 5: Appointment
  appointment: {
    title: string;
    subtitle: string;
    notificationEmail: string;
    calendlyUrl: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
    showNotifications: boolean;
  };

  // SECTION 6: Footer
  footer: {
    description: string;
    email: string;
    phone: string;
    location: string;
    linkedinUrl?: string;
    whatsappUrl?: string;
    twitterUrl?: string;
    githubUrl?: string;
    developerCredit: string;
    fullName?: string;
  };

  // Metadata
  metadata: {
    createdAt: string;
    updatedAt: string;
    version: string;
    locale: 'fr' | 'en';
  };
}

export interface Language {
  code: string;
  name: string;
  flag: string;
  level: string;
  audioUrl: string;
  audioTranscript: string;
  isNative: boolean;
}

export interface Experience {
  company: string;
  position: string;
  period: string;
  location?: string;
  description: string;
  imageUrl?: string;
  imageFile?: File;
  skills: Array<{
    name: string;
    percentage: number;
    skillId?: string;
  }>;
  result: string;
}

export interface Document {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  file?: File;
  fileUrl: string;
}

export interface PreviewData {
  hero: {
    name: string;
    title: string;
    tagline: string;
    isFreelance: boolean;
    roles: string[];
    searchTypes: string[];
    projectsCount: number;
    skillsCount: number;
    photoUrl: string;
    description: string;
    organizationLogo?: string;   // Nouveau : logo de l'école
    organizationName?: string;   // Nouveau : nom de l'école
  };
  video: {
    url: string;
    transcript: string;
    title: string;
    subtitle: string;
  };
  languages: Array<{
    code: string;
    name: string;
    flag: string;
    level: string;
    audioUrl?: string;
    audioTranscript?: string;
    isNative: boolean;
  }>;
  digitalSkills: {
    officeSuite: Array<{ name: string; description: string; percentage: number }>;
    managementTools: Array<{ name: string; description: string; percentage: number }>;
  };
  experiences: Array<{
    company: string;
    position: string;
    period: string;
    result: string;
    skills: Array<{ name: string; percentage: number }>;
    imageUrl?: string;
    description?: string;
  }>;
  documents: Array<{
    title: string;
    type: string;
    badge: string;
    color: string;
    description: string;
    size: string;
  }>;
  appointment: {
    title: string;
    subtitle?: string;
    calendlyUrl: string;
    notificationEmail: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
  };
  footer: {
    email: string;
    phone: string;
    location: string;
    linkedinUrl: string;
    whatsappUrl: string;
    description: string;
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
      audioUrl: "",
      audioTranscript: "",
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