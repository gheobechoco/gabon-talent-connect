import React, { createContext, useContext, useState, useEffect } from "react";

// Interface complète du portfolio
export interface PortfolioData {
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

  video: {
    url: string;
    transcript: string;
    title?: string;
  };

  languages: Array<{
    code: string;
    name: string;
    level: string;
    isNative: boolean;
    audioUrl?: string;
  }>;

  skills: {
    officeSuite: Array<{
      name: string;
      description: string;
      percentage: number;
    }>;
    digitalTools: Array<{
      name: string;
      description: string;
      percentage: number;
    }>;
  };

  experiences: Array<{
    title: string;
    role: string;
    period: string;
    image?: string;
    skills: Array<{
      name: string;
      percentage: number;
    }>;
    result: string;
  }>;

  documents: Array<{
    title: string;
    type: string;
    description: string;
    size: string;
    badge: string;
    color: string;
    file?: File;
  }>;

  contact: {
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    whatsapp?: string;
    calendlyUrl?: string;
    notificationEmail?: string;
  };
}

// Données par défaut
export const DEFAULT_PORTFOLIO: PortfolioData = {
  hero: {
    name: "Sergent Lazare Prince",
    title: "Étudiant en Communication",
    tagline: "De l'idée au projet, du potentiel à l'opportunité",
    isFreelance: false,
    roles: [],
    searchTypes: ["Mission freelance"],
    projectsCount: 12,
    skillsCount: 15,
    description: "Étudiant passionné transformant mes compétences en opportunités professionnelles.",
  },
  video: {
    url: "",
    transcript: "",
    title: "Ma Présentation en Vidéo",
  },
  languages: [
    {
      code: "FR",
      name: "Français",
      level: "C2 - Natif",
      isNative: true,
    },
    {
      code: "GB",
      name: "Anglais",
      level: "B2 - Intermédiaire Supérieur",
      isNative: false,
    },
    {
      code: "ES",
      name: "Espagnol",
      level: "B1 - Intermédiaire",
      isNative: false,
    },
  ],
  skills: {
    officeSuite: [],
    digitalTools: [],
  },
  experiences: [],
  documents: [
    {
      title: "Recommandations",
      type: "Références",
      description: "Lettres de recommandation professeurs",
      size: "456 KB",
      badge: "3 lettres",
      color: "from-red-400 to-pink-400",
    },
    {
      title: "Relevé de Notes",
      type: "Académique",
      description: "Bulletins et relevés de notes officiels",
      size: "678 KB",
      badge: "Certifié",
      color: "from-slate-500 to-slate-700",
    },
    {
      title: "Curriculum Vitae",
      type: "CV",
      description: "CV complet avec parcours académique et projets",
      size: "245 KB",
      badge: "Mis à jour",
      color: "from-red-400 to-orange-300",
    },
  ],
  contact: {
    email: "contact@example.com",
    phone: "+241 077657635",
    location: "Port Gentil, GABON",
    linkedin: "",
    whatsapp: "",
    calendlyUrl: "",
    notificationEmail: "",
  },
};

// Contexte
interface WizardContextType {
  data: PortfolioData;
  updateData: (updates: Partial<PortfolioData>) => void;
  updateSection: (section: keyof PortfolioData, updates: any) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  resetData: () => void;
  exportJSON: () => string;
  importJSON: (json: string) => boolean;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

export const WizardProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [currentStep, setCurrentStep] = useState(0);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("portfolio_wizard");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to load saved portfolio", err);
      }
    }
  }, []);

  // Save to localStorage on data change
  useEffect(() => {
    localStorage.setItem("portfolio_wizard", JSON.stringify(data));
  }, [data]);

  const updateData = (updates: Partial<PortfolioData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const updateSection = (section: keyof PortfolioData, updates: any) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        ...updates,
      },
    }));
  };

  const resetData = () => {
    setData(DEFAULT_PORTFOLIO);
    setCurrentStep(0);
    localStorage.removeItem("portfolio_wizard");
  };

  const exportJSON = (): string => {
    return JSON.stringify(data, null, 2);
  };

  const importJSON = (json: string): boolean => {
    try {
      const parsed = JSON.parse(json);
      setData(parsed);
      return true;
    } catch (err) {
      console.error("Failed to import JSON", err);
      return false;
    }
  };

  const value: WizardContextType = {
    data,
    updateData,
    updateSection,
    currentStep,
    setCurrentStep,
    resetData,
    exportJSON,
    importJSON,
  };

  return (
    <WizardContext.Provider value={value}>{children}</WizardContext.Provider>
  );
};

export const useWizard = () => {
  const context = useContext(WizardContext);
  if (!context) {
    throw new Error("useWizard doit être utilisé dans WizardProvider");
  }
  return context;
};
