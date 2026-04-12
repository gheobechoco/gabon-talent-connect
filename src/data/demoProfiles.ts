// Demo profiles data shared between CVthèque and PorteCV preview
export interface DemoProfile {
  id: string;
  name: string;
  diplome: string;
  niveau: string;
  localisation: string;
  disponibilite: string;
  domaines: string[];
  score: number;
  certifie: boolean;
  photo: string;
  filiere: string;
  level: string;
  portecvType: "premium" | "medium"; // Type de PorteCV
  schoolName?: string;
  schoolLogoUrl?: string;
  languages: Array<{ code: string; name: string; level: string }>;
  experiences: Array<{ company: string; role: string; period: string; result: string }>;
  description?: string;
  email?: string;
  phone?: string;
  videoUrl?: string;
  skills?: Array<{ name: string; percentage: number }>;
  documents?: Array<{ title: string; type: string; description: string; badge: string }>;
}

export const demoProfiles: DemoProfile[] = [
  {
    id: "marie-ndong",
    name: "Marie Ndong",
    diplome: "Master 2 Management",
    niveau: "Bac+5",
    localisation: "Libreville",
    disponibilite: "Immédiate",
    domaines: ["Management stratégique", "Audit Interne"],
    score: 92,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400",
    filiere: "Commerce",
    level: "Master 2",
    portecvType: "premium",
    schoolName: "Université Omar Bongo",
    description: "Passionnée par le management stratégique et l'audit interne, je transforme chaque défi en opportunité de croissance. Diplômée en Master 2 Management à l'Université Omar Bongo.",
    email: "marie.ndong@portecv.ga",
    phone: "+241 77 12 34 56",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "C1 · Avancé" },
      { code: "DE", name: "Allemand", level: "A2 · Élémentaire" },
    ],
    experiences: [
      { company: "Cabinet d'Audit Central", role: "Analyste Junior (Stage)", period: "Jan 2023 - Juin 2023", result: "+10% optimisation process" },
      { company: "Banque BGFI", role: "Assistante Contrôle de Gestion", period: "Juil 2022 - Déc 2022", result: "Reporting mensuel automatisé" },
    ],
    skills: [
      { name: "Microsoft Excel", percentage: 95 },
      { name: "SAP", percentage: 78 },
      { name: "Audit Interne", percentage: 88 },
      { name: "Gestion de Projet", percentage: 85 },
      { name: "Power BI", percentage: 72 },
    ],
    documents: [
      { title: "CV Marie Ndong", type: "CV", description: "CV complet 2024", badge: "PDF" },
      { title: "Diplôme Master 2", type: "Diplôme", description: "Management - UOB", badge: "Certifié" },
      { title: "Attestation de Stage", type: "Attestation", description: "Cabinet d'Audit Central", badge: "Vérifié" },
    ],
  },
  {
    id: "jean-pierre-mba",
    name: "Jean-Pierre Mba",
    diplome: "Master 1 Ingénierie",
    niveau: "Bac+4",
    localisation: "Port-Gentil",
    disponibilite: "Juin 2025",
    domaines: ["Ingénierie Systèmes", "Cyber-sécurité"],
    score: 85,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    filiere: "Informatique",
    level: "Master 1",
    portecvType: "medium",
    schoolName: "Sup de Com",
    description: "Ingénieur systèmes spécialisé en cybersécurité. Je conçois des architectures réseau sécurisées et développe des solutions de protection contre les menaces avancées.",
    email: "jp.mba@portecv.ga",
    phone: "+241 66 23 45 67",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B2 · Intermédiaire avancé" },
    ],
    experiences: [
      { company: "TechGabon SARL", role: "Développeur Systèmes", period: "2022-2023", result: "Architecture sécurisée déployée" },
      { company: "Gabon Telecom", role: "Stagiaire Réseau", period: "Été 2022", result: "Migration de 50 postes" },
    ],
    skills: [
      { name: "Linux / Unix", percentage: 90 },
      { name: "Python", percentage: 85 },
      { name: "Cybersécurité", percentage: 82 },
      { name: "Docker / K8s", percentage: 75 },
      { name: "Cisco Networking", percentage: 78 },
    ],
    documents: [
      { title: "CV Jean-Pierre Mba", type: "CV", description: "CV Technique 2024", badge: "PDF" },
      { title: "Certification CompTIA", type: "Certification", description: "Security+", badge: "Certifié" },
    ],
  },
  {
    id: "christelle-ondo",
    name: "Christelle Ondo",
    diplome: "Licence 3 Droit & RH",
    niveau: "Bac+3",
    localisation: "Franceville",
    disponibilite: "Immédiate",
    domaines: ["Droit & Fiscalité", "Ressources Humaines"],
    score: 78,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    filiere: "Droit",
    level: "Licence 3",
    portecvType: "premium",
    schoolName: "Université Masuku",
    description: "Juriste RH en formation, spécialisée en droit du travail gabonais et gestion des ressources humaines. Rigoureuse et passionnée par la justice sociale.",
    email: "christelle.ondo@portecv.ga",
    phone: "+241 74 34 56 78",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B1 · Intermédiaire" },
      { code: "ES", name: "Espagnol", level: "A2 · Élémentaire" },
    ],
    experiences: [
      { company: "Cabinet Juridique Mbeng", role: "Assistante Juridique (Stage)", period: "Été 2023", result: "Rédaction de 15 actes" },
    ],
    skills: [
      { name: "Droit du Travail", percentage: 88 },
      { name: "Code CIMA", percentage: 75 },
      { name: "Gestion RH", percentage: 82 },
      { name: "Microsoft Word", percentage: 92 },
    ],
    documents: [
      { title: "CV Christelle Ondo", type: "CV", description: "CV Juridique 2024", badge: "PDF" },
      { title: "Licence Droit", type: "Diplôme", description: "Université Masuku", badge: "Certifié" },
    ],
  },
  {
    id: "alain-akoure",
    name: "Alain Akouré",
    diplome: "Licence 2 Gestion",
    niveau: "Bac+2",
    localisation: "Libreville",
    disponibilite: "Stage",
    domaines: ["Communication", "Gestion de projet"],
    score: 80,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    filiere: "Gestion",
    level: "Licence 2",
    portecvType: "medium",
    schoolName: "Sup de Com",
    description: "Étudiant en gestion avec une forte appétence pour la communication digitale. Je transforme chaque projet en réussite grâce à une approche méthodique et créative.",
    email: "alain.akoure@portecv.ga",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B1 · Intermédiaire" },
    ],
    experiences: [
      { company: "Association Jeunesse Active", role: "Chargé de Communication", period: "2023", result: "+200 abonnés réseaux" },
    ],
    skills: [
      { name: "Canva", percentage: 90 },
      { name: "Community Management", percentage: 78 },
      { name: "Excel", percentage: 72 },
    ],
    documents: [
      { title: "CV Alain Akouré", type: "CV", description: "CV Communication 2024", badge: "PDF" },
    ],
  },
  {
    id: "sarah-ntoul",
    name: "Sarah Ntoul",
    diplome: "Licence 1 Généraliste",
    niveau: "Bac+1",
    localisation: "Oyem",
    disponibilite: "Alternance",
    domaines: ["Excel", "Anglais", "Négociation"],
    score: 74,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400",
    filiere: "Commerce",
    level: "Licence 1",
    portecvType: "premium",
    schoolName: "Université Omar Bongo",
    description: "Étudiante motivée en première année, déjà dotée d'une solide expérience en service client. Trilingue et passionnée par le commerce international.",
    email: "sarah.ntoul@portecv.ga",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B2 · Intermédiaire avancé" },
      { code: "ES", name: "Espagnol", level: "B1 · Intermédiaire" },
    ],
    experiences: [
      { company: "Restaurant Chez Maman Gabonaise", role: "Serveur & Gestion de Salle", period: "Étés 2022-2023", result: "+15% de pourboires" },
    ],
    skills: [
      { name: "Négociation", percentage: 75 },
      { name: "Excel", percentage: 68 },
      { name: "Service Client", percentage: 88 },
    ],
    documents: [
      { title: "CV Sarah Ntoul", type: "CV", description: "CV Commercial 2024", badge: "PDF" },
    ],
  },
  {
    id: "sergent-lazare",
    name: "Sergent Lazare",
    diplome: "Licence Génie Civil",
    niveau: "Bac+3",
    localisation: "Libreville",
    disponibilite: "Stage",
    domaines: ["AutoCAD", "BIM", "Métré"],
    score: 98,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    filiere: "Informatique",
    level: "Licence 3",
    portecvType: "premium",
    schoolName: "USTM",
    description: "De l'idée au projet, du potentiel à l'opportunité. Passionné par le génie civil et les nouvelles technologies de construction. Expert AutoCAD et BIM.",
    email: "lazare.sergent@portecv.ga",
    phone: "+241 65 45 67 89",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B2 · Intermédiaire avancé" },
      { code: "ES", name: "Espagnol", level: "A1 · Débutant" },
    ],
    experiences: [
      { company: "BTP Gabon Construction", role: "Assistant Chef de Chantier", period: "Jan - Juin 2023", result: "Suivi de 3 chantiers" },
      { company: "Cabinet Archi+", role: "Dessinateur Projeteur (Stage)", period: "2022", result: "12 plans AutoCAD livrés" },
    ],
    skills: [
      { name: "AutoCAD", percentage: 95 },
      { name: "Revit BIM", percentage: 88 },
      { name: "Métré / Devis", percentage: 82 },
      { name: "MS Project", percentage: 75 },
      { name: "SolidWorks", percentage: 70 },
    ],
    documents: [
      { title: "CV Sergent Lazare", type: "CV", description: "CV BTP 2024", badge: "PDF" },
      { title: "Licence Génie Civil", type: "Diplôme", description: "USTM", badge: "Certifié" },
      { title: "Certificat AutoCAD", type: "Certification", description: "Autodesk Certified", badge: "Pro" },
    ],
  },
  {
    id: "ange-mboumba",
    name: "Ange Mboumba",
    diplome: "Master 1 Marketing",
    niveau: "Bac+4",
    localisation: "Libreville",
    disponibilite: "Immédiate",
    domaines: ["Marketing Digital", "Community Management"],
    score: 88,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    filiere: "Marketing",
    level: "Master 1",
    portecvType: "medium",
    schoolName: "Sup de Com",
    description: "Spécialiste du marketing digital avec une expertise en stratégie social media. J'accompagne les marques dans leur transformation numérique.",
    email: "ange.mboumba@portecv.ga",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "C1 · Avancé" },
    ],
    experiences: [
      { company: "Digital Agency LBV", role: "Community Manager Junior", period: "2023-2024", result: "+45% engagement" },
    ],
    skills: [
      { name: "Meta Ads", percentage: 90 },
      { name: "Google Analytics", percentage: 85 },
      { name: "Photoshop", percentage: 78 },
      { name: "Stratégie Digitale", percentage: 88 },
    ],
    documents: [
      { title: "CV Ange Mboumba", type: "CV", description: "CV Marketing 2024", badge: "PDF" },
      { title: "Google Ads Certification", type: "Certification", description: "Google", badge: "Certifié" },
    ],
  },
  {
    id: "prisca-obiang",
    name: "Prisca Obiang",
    diplome: "Licence 3 Communication",
    niveau: "Bac+3",
    localisation: "Port-Gentil",
    disponibilite: "Stage",
    domaines: ["Communication", "Relations Publiques"],
    score: 82,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    filiere: "Communication",
    level: "Licence 3",
    portecvType: "medium",
    schoolName: "Sup de Com",
    description: "Communicante créative spécialisée en relations publiques. Expérience en médias gabonais et rédaction de contenu institutionnel.",
    email: "prisca.obiang@portecv.ga",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B1 · Intermédiaire" },
    ],
    experiences: [
      { company: "Radio Gabon", role: "Stagiaire Communication", period: "2023", result: "Rédaction de 20 communiqués" },
    ],
    skills: [
      { name: "Rédaction Web", percentage: 88 },
      { name: "Relations Presse", percentage: 80 },
      { name: "Canva / InDesign", percentage: 75 },
    ],
    documents: [
      { title: "CV Prisca Obiang", type: "CV", description: "CV Communication 2024", badge: "PDF" },
    ],
  },
  {
    id: "franck-mihindou",
    name: "Franck Mihindou",
    diplome: "Master 2 Finance",
    niveau: "Bac+5",
    localisation: "Franceville",
    disponibilite: "CDI",
    domaines: ["Finance", "Comptabilité", "Audit"],
    score: 91,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    filiere: "Finance",
    level: "Master 2",
    portecvType: "premium",
    schoolName: "Université Masuku",
    description: "Financier rigoureux avec une expertise en analyse financière et audit. Diplômé Master 2 Finance d'entreprise. Prêt pour un poste à responsabilité.",
    email: "franck.mihindou@portecv.ga",
    phone: "+241 62 56 78 90",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B2 · Intermédiaire avancé" },
      { code: "ES", name: "Espagnol", level: "A2 · Élémentaire" },
    ],
    experiences: [
      { company: "Banque Populaire du Gabon", role: "Analyste Financier (Stage)", period: "2023", result: "Analyse de 50+ dossiers" },
      { company: "Cabinet Ernst & Young LBV", role: "Auditeur Junior", period: "2022", result: "5 missions d'audit menées" },
    ],
    skills: [
      { name: "Analyse Financière", percentage: 92 },
      { name: "SAP / SAGE", percentage: 85 },
      { name: "Excel Avancé", percentage: 95 },
      { name: "Audit Comptable", percentage: 88 },
    ],
    documents: [
      { title: "CV Franck Mihindou", type: "CV", description: "CV Finance 2024", badge: "PDF" },
      { title: "Master 2 Finance", type: "Diplôme", description: "Université Masuku", badge: "Certifié" },
    ],
  },
  {
    id: "melanie-nguema",
    name: "Mélanie Nguema",
    diplome: "Licence 2 RH",
    niveau: "Bac+2",
    localisation: "Oyem",
    disponibilite: "Alternance",
    domaines: ["Ressources Humaines", "Recrutement"],
    score: 76,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400",
    filiere: "RH",
    level: "Licence 2",
    portecvType: "medium",
    schoolName: "Sup de Com",
    description: "Étudiante en RH passionnée par le recrutement et la gestion des talents. Expérience en tri de CV et conduite d'entretiens.",
    email: "melanie.nguema@portecv.ga",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "A2 · Élémentaire" },
    ],
    experiences: [
      { company: "Cabinet RH Solutions", role: "Assistante RH", period: "Été 2023", result: "Tri de 100+ CV" },
    ],
    skills: [
      { name: "Recrutement", percentage: 78 },
      { name: "Gestion Paie", percentage: 65 },
      { name: "SIRH", percentage: 60 },
    ],
    documents: [
      { title: "CV Mélanie Nguema", type: "CV", description: "CV RH 2024", badge: "PDF" },
    ],
  },
  {
    id: "steeve-moussavou",
    name: "Steeve Moussavou",
    diplome: "Master 1 Informatique",
    niveau: "Bac+4",
    localisation: "Libreville",
    disponibilite: "CDI",
    domaines: ["Développement", "Base de données"],
    score: 89,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    filiere: "Informatique",
    level: "Master 1",
    portecvType: "premium",
    schoolName: "IPG Libreville",
    description: "Développeur Full-Stack avec 3 applications en production. Spécialisé en React, Node.js et PostgreSQL. Passionné par l'innovation technologique au Gabon.",
    email: "steeve.moussavou@portecv.ga",
    phone: "+241 77 67 89 01",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "B2 · Intermédiaire avancé" },
    ],
    experiences: [
      { company: "StartApp Gabon", role: "Développeur Full-Stack", period: "2022-2024", result: "3 apps en production" },
      { company: "Freelance", role: "Développeur Web", period: "2021-2022", result: "8 sites livrés" },
    ],
    skills: [
      { name: "React / TypeScript", percentage: 92 },
      { name: "Node.js", percentage: 88 },
      { name: "PostgreSQL", percentage: 85 },
      { name: "Docker", percentage: 72 },
      { name: "Git / CI-CD", percentage: 80 },
    ],
    documents: [
      { title: "CV Steeve Moussavou", type: "CV", description: "CV Dev 2024", badge: "PDF" },
      { title: "Portfolio GitHub", type: "Portfolio", description: "12 projets open-source", badge: "Pro" },
    ],
  },
  {
    id: "sandra-moussodji",
    name: "Sandra Moussodji",
    diplome: "Master 2 Marketing",
    niveau: "Bac+5",
    localisation: "Port-Gentil",
    disponibilite: "Immédiate",
    domaines: ["Marketing Stratégique", "Branding"],
    score: 93,
    certifie: true,
    photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400",
    filiere: "Marketing",
    level: "Master 2",
    portecvType: "premium",
    schoolName: "IAE Port-Gentil",
    description: "Experte en branding et marketing stratégique. Créatrice de concepts de marque innovants avec une vision pan-africaine. +30% de notoriété pour mes clients.",
    email: "sandra.moussodji@portecv.ga",
    phone: "+241 74 78 90 12",
    languages: [
      { code: "FR", name: "Français", level: "C2 · Natif" },
      { code: "GB", name: "Anglais", level: "C1 · Avancé" },
      { code: "ES", name: "Espagnol", level: "B1 · Intermédiaire" },
    ],
    experiences: [
      { company: "Agence Créative POG", role: "Chargée de Branding", period: "2023-2024", result: "+30% notoriété marque" },
      { company: "Total Energies Gabon", role: "Stagiaire Marketing", period: "2022", result: "Campagne RSE primée" },
    ],
    skills: [
      { name: "Branding", percentage: 95 },
      { name: "Stratégie Marketing", percentage: 90 },
      { name: "Adobe Creative Suite", percentage: 85 },
      { name: "Études de Marché", percentage: 82 },
    ],
    documents: [
      { title: "CV Sandra Moussodji", type: "CV", description: "CV Marketing 2024", badge: "PDF" },
      { title: "Master 2 Marketing", type: "Diplôme", description: "IAE POG", badge: "Certifié" },
      { title: "Portfolio Branding", type: "Portfolio", description: "10 projets", badge: "Pro" },
    ],
  },
];

export const getDemoProfileById = (id: string): DemoProfile | undefined => {
  return demoProfiles.find(p => p.id === id);
};

export const isUUID = (str: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
};
