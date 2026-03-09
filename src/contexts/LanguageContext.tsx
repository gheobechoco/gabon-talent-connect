import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

type Language = "fr" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Traductions basiques
const translations: Record<Language, Record<string, string>> = {
  fr: {
    "nav.home": "Accueil",
    "nav.jobs": "Offres d'emploi",
    "nav.cvtheque": "CVthèque",
    "nav.schools": "Écoles partenaires",
    "nav.myportecv": "Mon PorteCV",
    "nav.applications": "Mes candidatures",
    "nav.top25": "Top 25",
    "nav.postjob": "Publier une offre",
    "nav.students": "Mes étudiants",
    "nav.certifications": "Certifications",
    "nav.statistics": "Statistiques",
    "auth.signin": "Se connecter",
    "auth.signout": "Déconnexion",
    "auth.myspace": "Mon espace",
    "cta.createportecv": "Créer mon PorteCV",
    "space.school": "Espace École",
    "space.recruiter": "Espace Recruteur",
  },
  en: {
    "nav.home": "Home",
    "nav.jobs": "Job Offers",
    "nav.cvtheque": "CV Library",
    "nav.schools": "Partner Schools",
    "nav.myportecv": "My PorteCV",
    "nav.applications": "My Applications",
    "nav.top25": "Top 25",
    "nav.postjob": "Post a Job",
    "nav.students": "My Students",
    "nav.certifications": "Certifications",
    "nav.statistics": "Statistics",
    "auth.signin": "Sign In",
    "auth.signout": "Sign Out",
    "auth.myspace": "My Space",
    "cta.createportecv": "Create my PorteCV",
    "space.school": "School Space",
    "space.recruiter": "Recruiter Space",
  },
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>("fr");

  useEffect(() => {
    // Charger la préférence de langue depuis localStorage ou DB
    const loadLanguage = async () => {
      const savedLang = localStorage.getItem("language") as Language | null;
      if (savedLang) {
        setLanguageState(savedLang);
      }

      if (user) {
        const { data } = await supabase
          .from("user_preferences")
          .select("language")
          .eq("user_id", user.id)
          .maybeSingle();

        if (data?.language) {
          setLanguageState(data.language as Language);
          localStorage.setItem("language", data.language);
        }
      }
    };

    loadLanguage();
  }, [user]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);

    if (user) {
      await supabase
        .from("user_preferences")
        .upsert({
          user_id: user.id,
          language: lang,
          updated_at: new Date().toISOString(),
        });
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
