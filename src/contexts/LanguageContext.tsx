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

// Traductions complètes pour toute la plateforme
const translations: Record<Language, Record<string, string>> = {
  fr: {
    // Navigation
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
    "nav.about": "À propos",
    "nav.contact": "Contact",
    
    // Auth
    "auth.signin": "Se connecter",
    "auth.signout": "Déconnexion",
    "auth.myspace": "Mon espace",
    "auth.signup": "S'inscrire",
    "auth.email": "Email",
    "auth.password": "Mot de passe",
    "auth.forgotpassword": "Mot de passe oublié ?",
    "auth.login": "Connexion",
    "auth.signup.tab": "Inscription",
    "auth.login.title": "Connexion",
    "auth.signup.title": "Créer un compte",
    "auth.login.subtitle": "Accédez à votre espace PorteCV",
    "auth.signup.subtitle": "Rejoignez la communauté PorteCV",
    "auth.email.placeholder": "votre@email.com",
    "auth.password.placeholder": "••••••••",
    "auth.login.button": "Se connecter",
    "auth.login.loading": "Connexion...",
    "auth.signup.button": "Créer mon compte",
    "auth.signup.loading": "Création...",
    "auth.firstname": "Prénom",
    "auth.lastname": "Nom",
    "auth.role.label": "Je suis un(e)",
    "auth.role.student": "Étudiant",
    "auth.role.student.desc": "Créez votre PorteCV et trouvez un emploi",
    "auth.role.recruiter": "Recruteur",
    "auth.role.recruiter.desc": "Publiez des annonces et trouvez des talents",
    "auth.role.school": "École",
    "auth.role.school.desc": "Gérez et certifiez vos étudiants",
    "auth.avatar.title": "Photo de profil",
    "auth.avatar.subtitle": "Visible sur votre dashboard",
    "auth.avatar.required": "Avatar requis",
    "auth.avatar.required.desc": "Veuillez choisir un avatar ou importer une photo",
    "auth.footer": "© 2025 PorteCV — Tous droits réservés",
    
    // Dashboard
    "dashboard.welcome": "Bienvenue sur votre tableau de bord",
    "dashboard.hello": "Bonjour",
    "dashboard.applications": "Candidatures",
    "dashboard.pending": "En attente",
    "dashboard.interviews": "Entretiens",
    "dashboard.offers": "Offres",
    "dashboard.myportecv": "Mon PorteCV",
    "dashboard.manage": "Gérez votre portfolio professionnel",
    "dashboard.published": "Publié",
    "dashboard.draft": "Brouillon",
    "dashboard.completed": "complété",
    "dashboard.edit": "Modifier",
    "dashboard.view": "Voir",
    "dashboard.noportecv": "Vous n'avez pas encore de PorteCV",
    "dashboard.createportecv.desc": "Créez votre portfolio numérique pour vous démarquer",
    "dashboard.recentapplications": "Mes candidatures récentes",
    "dashboard.noapplications": "Aucune candidature pour le moment",
    "dashboard.statistics": "Statistiques",
    "dashboard.quickactions": "Actions rapides",
    "dashboard.browsejobs": "Parcourir les offres",
    "dashboard.manageportecv": "Gérer mon PorteCV",
    "dashboard.mycertifications": "Mes certifications",
    "dashboard.error": "Erreur lors du chargement des données",
    
    // CTA
    "cta.createportecv": "Créer mon PorteCV",
    "cta.learn more": "En savoir plus",
    "cta.getstarted": "Commencer",
    "cta.apply": "Postuler",
    "cta.save": "Enregistrer",
    "cta.cancel": "Annuler",
    "cta.delete": "Supprimer",
    "cta.add": "Ajouter",
    
    // Spaces
    "space.school": "Espace École",
    "space.recruiter": "Espace Recruteur",
    "space.student": "Espace Étudiant",
    
    // Status
    "status.pending": "En attente",
    "status.interview": "Entretien",
    "status.accepted": "Accepté",
    "status.rejected": "Rejeté",
    
    // Common
    "common.loading": "Chargement...",
    "common.search": "Rechercher",
    "common.filter": "Filtrer",
    "common.sort": "Trier",
    "common.all": "Tous",
    "common.name": "Nom",
    "common.description": "Description",
    "common.date": "Date",
    "common.location": "Localisation",
    "common.company": "Entreprise",
    "common.position": "Poste",
    "common.salary": "Salaire",
    "common.type": "Type",
    "common.level": "Niveau",
    "common.skills": "Compétences",
    "common.experience": "Expérience",
    "common.education": "Formation",
    "common.languages": "Langues",
    "common.projects": "Projets",
    "common.contact": "Contact",
    "common.phone": "Téléphone",
    "common.address": "Adresse",
    "common.website": "Site web",
    "common.social": "Réseaux sociaux",
    
    // Footer
    "footer.about": "À propos",
    "footer.terms": "CGU",
    "footer.privacy": "Confidentialité",
    "footer.legal": "Mentions légales",
    "footer.contact": "Nous contacter",
    "footer.rights": "Tous droits réservés",
  },
  en: {
    // Navigation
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
    "nav.about": "About",
    "nav.contact": "Contact",
    
    // Auth
    "auth.signin": "Sign In",
    "auth.signout": "Sign Out",
    "auth.myspace": "My Space",
    "auth.signup": "Sign Up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.forgotpassword": "Forgot password?",
    "auth.login": "Login",
    "auth.signup.tab": "Sign Up",
    "auth.login.title": "Login",
    "auth.signup.title": "Create an account",
    "auth.login.subtitle": "Access your PorteCV space",
    "auth.signup.subtitle": "Join the PorteCV community",
    "auth.email.placeholder": "your@email.com",
    "auth.password.placeholder": "••••••••",
    "auth.login.button": "Sign in",
    "auth.login.loading": "Signing in...",
    "auth.signup.button": "Create my account",
    "auth.signup.loading": "Creating...",
    "auth.firstname": "First name",
    "auth.lastname": "Last name",
    "auth.role.label": "I am a",
    "auth.role.student": "Student",
    "auth.role.student.desc": "Create your PorteCV and find a job",
    "auth.role.recruiter": "Recruiter",
    "auth.role.recruiter.desc": "Post job listings and find talent",
    "auth.role.school": "School",
    "auth.role.school.desc": "Manage and certify your students",
    "auth.avatar.title": "Profile photo",
    "auth.avatar.subtitle": "Visible on your dashboard",
    "auth.avatar.required": "Avatar required",
    "auth.avatar.required.desc": "Please choose an avatar or upload a photo",
    "auth.footer": "© 2025 PorteCV — All rights reserved",
    
    // Dashboard
    "dashboard.welcome": "Welcome to your dashboard",
    "dashboard.hello": "Hello",
    "dashboard.applications": "Applications",
    "dashboard.pending": "Pending",
    "dashboard.interviews": "Interviews",
    "dashboard.offers": "Offers",
    "dashboard.myportecv": "My PorteCV",
    "dashboard.manage": "Manage your professional portfolio",
    "dashboard.published": "Published",
    "dashboard.draft": "Draft",
    "dashboard.completed": "completed",
    "dashboard.edit": "Edit",
    "dashboard.view": "View",
    "dashboard.noportecv": "You don't have a PorteCV yet",
    "dashboard.createportecv.desc": "Create your digital portfolio to stand out",
    "dashboard.recentapplications": "My recent applications",
    "dashboard.noapplications": "No applications yet",
    "dashboard.statistics": "Statistics",
    "dashboard.quickactions": "Quick actions",
    "dashboard.browsejobs": "Browse jobs",
    "dashboard.manageportecv": "Manage my PorteCV",
    "dashboard.mycertifications": "My certifications",
    "dashboard.error": "Error loading data",
    
    // CTA
    "cta.createportecv": "Create my PorteCV",
    "cta.learn more": "Learn more",
    "cta.getstarted": "Get started",
    "cta.apply": "Apply",
    "cta.save": "Save",
    "cta.cancel": "Cancel",
    "cta.delete": "Delete",
    "cta.add": "Add",
    
    // Spaces
    "space.school": "School Space",
    "space.recruiter": "Recruiter Space",
    "space.student": "Student Space",
    
    // Status
    "status.pending": "Pending",
    "status.interview": "Interview",
    "status.accepted": "Accepted",
    "status.rejected": "Rejected",
    
    // Common
    "common.loading": "Loading...",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.sort": "Sort",
    "common.all": "All",
    "common.name": "Name",
    "common.description": "Description",
    "common.date": "Date",
    "common.location": "Location",
    "common.company": "Company",
    "common.position": "Position",
    "common.salary": "Salary",
    "common.type": "Type",
    "common.level": "Level",
    "common.skills": "Skills",
    "common.experience": "Experience",
    "common.education": "Education",
    "common.languages": "Languages",
    "common.projects": "Projects",
    "common.contact": "Contact",
    "common.phone": "Phone",
    "common.address": "Address",
    "common.website": "Website",
    "common.social": "Social networks",
    
    // Footer
    "footer.about": "About",
    "footer.terms": "Terms",
    "footer.privacy": "Privacy",
    "footer.legal": "Legal",
    "footer.contact": "Contact us",
    "footer.rights": "All rights reserved",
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
