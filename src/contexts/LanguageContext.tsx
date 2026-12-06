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
    "dashboard.mydashboard": "Mon tableau de bord",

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
    "footer.brand_desc": "Le CV académique certifié par l'école, pour les étudiants et jeunes diplômés du Gabon. Les recruteurs y publient leurs offres et consultent les profils.",
    "footer.jobs_by_sector": "Offres par métier",
    "footer.jobs_by_level": "Par niveau",
    "footer.resources": "Ressources",
    "footer.copyright": "© {year} PorteCV. Tous droits réservés. Made à Port-Gentil, Gabon.",
    "footer.sector.it": "Informatique & Numérique",
    "footer.sector.sales": "Commerce & Vente",
    "footer.sector.marketing": "Marketing & Communication",
    "footer.sector.finance": "Gestion & Finance",
    "footer.sector.logistics": "Logistique & Transport",
    "footer.sector.hr": "Ressources Humaines",
    "footer.level.internship": "Stage & Alternance",
    "footer.level.licence": "Licence (Bac+3)",
    "footer.level.master": "Master (Bac+5)",
    "footer.level.permanent": "CDI & CDD",
    "footer.level.top25": "Top 25 PorteCV",
    "footer.level.cvtheque": "CVthèque",
    "footer.res.about": "Qui sommes-nous ?",
    "footer.res.faq": "FAQ",
    "footer.res.contact": "Contact",
    "footer.res.schools": "Écoles partenaires",
    "footer.res.partner": "Devenir partenaire",
    "footer.res.recruiter": "Espace Recruteur",
    "footer.legal.terms": "Conditions d'utilisation",
    "footer.legal.privacy": "Politique de confidentialité",
    "footer.legal.mentions": "Mentions légales",

    // Index / Hero
    "hero.badge": "Le CV certifié par votre école",
    "hero.title_start": "Le CV signé par l'école qui connecte les",
    "hero.title_highlight": "talents gabonais",
    "hero.title_end": "à leur premier emploi",
    "hero.subtitle": "Votre école confirme votre diplôme et vos compétences, un QR code permet à tout recruteur de le vérifier. Gratuit pour les étudiants.",
    "hero.cta_student": "Créer mon PorteCV",
    "hero.cta_recruiter": "Espace Recruteur",

    // Stats
    "stats.portecv": "PorteCV certifiés",
    "stats.portecv_sub": "Profils vérifiés par nos écoles",
    "stats.companies": "Entreprises partenaires",
    "stats.companies_sub": "Qui recrutent activement",
    "stats.schools": "Écoles affiliées",
    "stats.schools_sub": "Dans tout le Gabon",
    "stats.placement": "Taux de placement",
    "stats.placement_sub": "En moins de 6 mois",
    "stats.trend.portecv": "+29% vs mois dernier",
    "stats.trend.companies": "+3 nouvelles entreprises",
    "stats.trend.schools": "UOB & ESGI ce mois",
    "stats.trend.placement": "+4 points ce mois",

    // Companies section
    "companies.title": "Les entreprises qui recrutent",
    "companies.subtitle": "Des entreprises du Gabon qui recrutent des jeunes diplômés",
    "companies.cta": "Voir toutes les entreprises",

    // Value propositions
    "values.title": "Engagés pour l'emploi au Gabon",
    "values.subtitle": "Une plateforme pensée pour chaque acteur de l'écosystème emploi gabonais",
    "values.student.title": "Étudiants & Diplômés",
    "values.student.subtitle": "Votre premier emploi commence ici",
    "values.student.f1": "Créez votre PorteCV en 30 minutes",
    "values.student.f2": "Certification officielle par votre école",
    "values.student.f3": "Accès gratuit et illimité aux offres",
    "values.student.f4": "QR code de vérification sur votre CV",
    "values.student.cta": "Créer mon PorteCV",
    "values.recruiter.title": "Entreprises",
    "values.recruiter.subtitle": "Des juniors dont l'école a confirmé le diplôme",
    "values.recruiter.f1": "Vue Recruteur Express en 10 secondes",
    "values.recruiter.f2": "Profils certifiés et vérifiés",
    "values.recruiter.f3": "Convention de stage prête à signer",
    "values.recruiter.f4": "Tableau de bord de suivi candidatures",
    "values.recruiter.cta": "Découvrir nos offres",
    "values.school.title": "Écoles & Universités",
    "values.school.subtitle": "Suivez l'insertion de vos étudiants",
    "values.school.f1": "Dashboard de suivi par promotion",
    "values.school.f2": "Certification officielle des PorteCV",
    "values.school.f3": "Statistiques d'insertion par filière",
    "values.school.f4": "Connexion directe avec les recruteurs",
    "values.school.cta": "Devenir partenaire",

    // How it works
    "howit.title": "Comment ça marche ?",
    "howit.subtitle": "Un processus simple et guidé pour créer votre PorteCV certifié",
    "howit.step1.title": "Créez votre compte",
    "howit.step1.desc": "Inscrivez-vous gratuitement avec votre email académique",
    "howit.step2.title": "Remplissez votre PorteCV",
    "howit.step2.desc": "Un assistant en 6 étapes vous guide",
    "howit.step3.title": "Faites-le certifier",
    "howit.step3.desc": "Votre école valide officiellement vos informations",
    "howit.step4.title": "Décrochez votre emploi",
    "howit.step4.desc": "Les recruteurs vous contactent directement",

    // QR section
    "qr.badge": "Innovation",
    "qr.title": "Du CV papier au PorteCV numérique en un scan",
    "qr.desc": "Générez un QR code unique pour votre PorteCV. Les recruteurs lors des job dating peuvent scanner votre CV papier et accéder instantanément à votre profil complet en ligne.",
    "qr.f1": "QR code personnalisé et sécurisé",
    "qr.f2": "Accès instantané à votre profil numérique",
    "qr.f3": "Statistiques de consultation en temps réel",
    "qr.f4": "Parfait pour les salons et événements",
    "qr.cta": "Générer mon QR code",
    "qr.certified": "✓ Certifié",

    // CTA section
    "cta.recruiter.title": "Prêt à trouver vos futurs talents ?",
    "cta.student.title": "Prêt à lancer votre carrière ?",
    "cta.recruiter.desc": "Recrutez un stagiaire ou un jeune diplômé dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer.",
    "cta.student.desc": "Créez votre PorteCV gratuitement, faites-le certifier par votre école et postulez aux offres publiées au Gabon.",
    "cta.recruiter.button": "Publier une annonce",
    "cta.student.button": "Créer mon PorteCV gratuitement",
    "cta.learnmore": "En savoir plus",

    // Header
    "header.signout": "Déconnexion",
    "header.school_space": "Espace École",
    "header.signin": "Se connecter",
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
    "dashboard.mydashboard": "My dashboard",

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
    "footer.brand_desc": "The school-certified academic CV for students and young graduates in Gabon. Recruiters post jobs and browse profiles.",
    "footer.jobs_by_sector": "Jobs by sector",
    "footer.jobs_by_level": "By level",
    "footer.resources": "Resources",
    "footer.copyright": "© {year} PorteCV. All rights reserved. Made in Port-Gentil, Gabon.",
    "footer.sector.it": "IT & Digital",
    "footer.sector.sales": "Sales & Retail",
    "footer.sector.marketing": "Marketing & Communications",
    "footer.sector.finance": "Finance & Management",
    "footer.sector.logistics": "Logistics & Transport",
    "footer.sector.hr": "Human Resources",
    "footer.level.internship": "Internships & Work-study",
    "footer.level.licence": "Bachelor's (Bac+3)",
    "footer.level.master": "Master's (Bac+5)",
    "footer.level.permanent": "Full-time & Contract",
    "footer.level.top25": "Top 25 PorteCV",
    "footer.level.cvtheque": "CV Library",
    "footer.res.about": "About us",
    "footer.res.faq": "FAQ",
    "footer.res.contact": "Contact",
    "footer.res.schools": "Partner Schools",
    "footer.res.partner": "Become a partner",
    "footer.res.recruiter": "Recruiter Space",
    "footer.legal.terms": "Terms of Service",
    "footer.legal.privacy": "Privacy Policy",
    "footer.legal.mentions": "Legal Notice",

    // Index / Hero
    "hero.badge": "The CV certified by your school",
    "hero.title_start": "The CV signed by the school that connects",
    "hero.title_highlight": "Gabonese talent",
    "hero.title_end": "to their first job",
    "hero.subtitle": "Your school confirms your degree and skills, and a QR code lets any recruiter check it. Free for students.",
    "hero.cta_student": "Create my PorteCV",
    "hero.cta_recruiter": "Recruiter Space",

    // Stats
    "stats.portecv": "Certified PorteCVs",
    "stats.portecv_sub": "Profiles verified by our schools",
    "stats.companies": "Partner companies",
    "stats.companies_sub": "Actively recruiting",
    "stats.schools": "Affiliated schools",
    "stats.schools_sub": "Across Gabon",
    "stats.placement": "Placement rate",
    "stats.placement_sub": "Within 6 months",
    "stats.trend.portecv": "+29% vs last month",
    "stats.trend.companies": "+3 new companies",
    "stats.trend.schools": "UOB & ESGI this month",
    "stats.trend.placement": "+4 points this month",

    // Companies section
    "companies.title": "Companies that are hiring",
    "companies.subtitle": "Companies in Gabon that hire young graduates",
    "companies.cta": "See all companies",

    // Value propositions
    "values.title": "Committed to employment in Gabon",
    "values.subtitle": "A platform designed for every actor in the Gabonese employment ecosystem",
    "values.student.title": "Students & Graduates",
    "values.student.subtitle": "Your first job starts here",
    "values.student.f1": "Create your PorteCV in 30 minutes",
    "values.student.f2": "Official certification by your school",
    "values.student.f3": "Free and unlimited access to job offers",
    "values.student.f4": "Verification QR code on your CV",
    "values.student.cta": "Create my PorteCV",
    "values.recruiter.title": "Companies",
    "values.recruiter.subtitle": "Juniors whose degree is confirmed by their school",
    "values.recruiter.f1": "Express Recruiter View in 10 seconds",
    "values.recruiter.f2": "Certified and verified profiles",
    "values.recruiter.f3": "Internship agreement ready to sign",
    "values.recruiter.f4": "Application tracking dashboard",
    "values.recruiter.cta": "Discover our offers",
    "values.school.title": "Schools & Universities",
    "values.school.subtitle": "Track your students' employability",
    "values.school.f1": "Tracking dashboard by class year",
    "values.school.f2": "Official PorteCV certification",
    "values.school.f3": "Employability statistics by field",
    "values.school.f4": "Direct connection with recruiters",
    "values.school.cta": "Become a partner",

    // How it works
    "howit.title": "How does it work?",
    "howit.subtitle": "A simple, guided process to create your certified PorteCV",
    "howit.step1.title": "Create your account",
    "howit.step1.desc": "Sign up for free with your academic email",
    "howit.step2.title": "Fill in your PorteCV",
    "howit.step2.desc": "A 6-step assistant guides you",
    "howit.step3.title": "Get it certified",
    "howit.step3.desc": "Your school officially validates your information",
    "howit.step4.title": "Land your job",
    "howit.step4.desc": "Recruiters contact you directly",

    // QR section
    "qr.badge": "Innovation",
    "qr.title": "From paper CV to digital PorteCV in one scan",
    "qr.desc": "Generate a unique QR code for your PorteCV. Recruiters at job fairs can scan your paper CV and instantly access your full online profile.",
    "qr.f1": "Personalized and secure QR code",
    "qr.f2": "Instant access to your digital profile",
    "qr.f3": "Real-time viewing statistics",
    "qr.f4": "Perfect for fairs and events",
    "qr.cta": "Generate my QR code",
    "qr.certified": "✓ Certified",

    // CTA section
    "cta.recruiter.title": "Ready to find your future talent?",
    "cta.student.title": "Ready to launch your career?",
    "cta.recruiter.desc": "Hire an intern or a recent graduate whose degree and skills are confirmed by their school, with the internship agreement ready to sign.",
    "cta.student.desc": "Create your PorteCV for free, have it certified by your school and apply to jobs posted in Gabon.",
    "cta.recruiter.button": "Post a job listing",
    "cta.student.button": "Create my PorteCV for free",
    "cta.learnmore": "Learn more",

    // Header
    "header.signout": "Sign out",
    "header.school_space": "School Space",
    "header.signin": "Sign in",
  },
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>("fr");

  useEffect(() => {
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
    return translations[language][key] || translations.fr[key] || key;
  };

  // Langue du document : lecteurs d'écran, correcteurs et moteurs de recherche
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

/**
 * Traduction en ligne, pour les textes propres à une page :
 *   const tx = useTx();  tx("Tarifs", "Pricing")
 * Pour les tableaux de données, utiliser `pickLang(language, FR_DATA, EN_DATA)`.
 */
export const useTx = () => {
  const { language } = useLanguage();
  return <T,>(fr: T, en: T): T => (language === "en" ? en : fr);
};

export const pickLang = <T,>(language: Language, fr: T, en: T): T => (language === "en" ? en : fr);
export type { Language };

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};