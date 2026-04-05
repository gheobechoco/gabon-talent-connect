// src/data/mockJobs.ts

// Imports des logos (adaptez les chemins si nécessaire)
import gabonOilLogo from "@/assets/companies/gabon-oil.png";
import afrijetLogo from "@/assets/companies/afrijet.png";
import ecole241Logo from "@/assets/companies/ecole241.png";
import ortecLogo from "@/assets/Ortec-Group.png";
import sogaraLogo from "@/assets/Sogara.png";
import speLogo from "@/assets/SPE-Gabon.png";

export interface MockJob {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  contract_type: string;
  duration: string;
  description: string;
  skills: string[];
  score: number;
  salary: string;
  posted: string;
  missions: string[];
  profile: string[];
  benefits: string[];
}

export const mockJobs: MockJob[] = [
  {
    id: "1",
    title: "Stagiaire Assistant Marketing",
    company: "Gabon Oil Company",
    logo: gabonOilLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "6 mois",
    description:
      "Rejoignez notre équipe dynamique pour participer au déploiement de la stratégie marketing digitale de la Société Nationale des Hydrocarbures du Gabon.",
    skills: ["Social Media", "Content Creation", "Analyse Data"],
    score: 92,
    salary: "250 000 FCFA/mois",
    posted: "Il y a 2 jours",
    missions: [
      "Participer à la stratégie marketing digitale",
      "Créer du contenu pour les réseaux sociaux",
      "Analyser les performances des campagnes",
      "Assister l'équipe dans les événements",
    ],
    profile: [
      "Étudiant en marketing, communication ou commerce",
      "Maîtrise des outils de création de contenu (Canva, Photoshop, etc.)",
      "Esprit analytique et créatif",
      "Autonomie et rigueur",
    ],
    benefits: [
      "Gratification attractive",
      "Tickets restaurant",
      "Accès au programme de formation interne",
    ],
  },
  {
    id: "2",
    title: "Stagiaire Assistant Consultant Junior",
    company: "Afrijet Business Service",
    logo: afrijetLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "3 mois",
    description:
      "Intégrez la compagnie aérienne leader du Gabon pour accompagner l'équipe consulting sur des projets d'envergure régionale.",
    skills: ["Management", "Stratégie", "PowerPoint"],
    score: 85,
    salary: "200 000 FCFA/mois",
    posted: "Il y a 3 jours",
    missions: [
      "Participer à l'élaboration de rapports d'analyse",
      "Assister les consultants sur des missions terrain",
      "Préparer des présentations clients",
      "Collecter et synthétiser des données",
    ],
    profile: [
      "Étudiant en école de commerce, management ou finance",
      "Excellentes compétences en communication",
      "Maîtrise du pack Office (PowerPoint, Excel)",
      "Capacité à travailler en équipe et en autonomie",
    ],
    benefits: [
      "Gratification selon profil",
      "Prise en charge du transport",
      "Titre de transport aérien à tarif préférentiel",
    ],
  },
  {
    id: "3",
    title: "Stagiaire Développeur Fullstack",
    company: "Ecole 241",
    logo: ecole241Logo,
    location: "Libreville / Remote",
    contract_type: "Stage",
    duration: "6 mois",
    description:
      "Participez au développement de solutions EdTech innovantes au sein de la première école de code du Gabon.",
    skills: ["React", "Node.js", "MongoDB"],
    score: 78,
    salary: "300 000 FCFA/mois",
    posted: "Il y a 5 jours",
    missions: [
      "Concevoir et développer des fonctionnalités front-end et back-end",
      "Optimiser les performances des applications",
      "Participer aux revues de code",
      "Documenter les développements réalisés",
    ],
    profile: [
      "Étudiant en informatique ou équivalent",
      "Première expérience en développement (stage, projet scolaire)",
      "Curiosité technique et autonomie",
      "Capacité à travailler en équipe",
    ],
    benefits: [
      "Gratification attractive",
      "Télétravail possible",
      "Accès à la formation continue Ecole 241",
      "Environnement innovant",
    ],
  },
  {
    id: "4",
    title: "Technicien HSE Junior",
    company: "SOGARA",
    logo: sogaraLogo,
    location: "Port-Gentil",
    contract_type: "CDD",
    duration: "12 mois",
    description:
      "Rejoignez la raffinerie gabonaise pour assurer le suivi des normes de sécurité et d'environnement sur les installations industrielles.",
    skills: ["HSE", "Audit", "Normes ISO"],
    score: 74,
    salary: "450 000 FCFA/mois",
    posted: "Il y a 1 semaine",
    missions: [
      "Participer aux audits HSE",
      "Assurer la veille réglementaire",
      "Mettre à jour les documents de sécurité",
      "Sensibiliser le personnel aux bonnes pratiques",
    ],
    profile: [
      "Bac+2 en hygiène sécurité environnement",
      "Connaissance des normes ISO 45001, 14001",
      "Rigueur et sens de l'organisation",
      "Bon relationnel et esprit d'équipe",
    ],
    benefits: [
      "Logement de fonction",
      "Transport collectif",
      "Mutuelle santé",
      "Prime de risque",
    ],
  },
  {
    id: "5",
    title: "Ingénieur Maintenance Industrielle",
    company: "Ortec Group Gabon",
    logo: ortecLogo,
    location: "Port-Gentil",
    contract_type: "CDI",
    duration: "Permanent",
    description:
      "Prenez en charge la maintenance préventive et curative des équipements industriels sur les sites pétroliers offshore et onshore.",
    skills: ["Mécanique", "Électricité", "SAP"],
    score: 70,
    salary: "800 000 FCFA/mois",
    posted: "Il y a 1 semaine",
    missions: [
      "Élaborer les plannings de maintenance préventive",
      "Diagnostiquer les pannes et proposer des solutions",
      "Superviser les équipes techniques",
      "Gérer le stock de pièces de rechange",
    ],
    profile: [
      "Diplôme d'ingénieur en maintenance industrielle",
      "Expérience de 2 à 5 ans",
      "Maîtrise des outils de GMAO (SAP)",
      "Anglais professionnel souhaité",
    ],
    benefits: [
      "Prime d'astreinte",
      "Logement et transport pris en charge",
      "Mutuelle familiale",
      "Plan d'épargne entreprise",
    ],
  },
  {
    id: "6",
    title: "Stagiaire Géosciences",
    company: "SPE Gabon",
    logo: speLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "4 mois",
    description:
      "Participez aux travaux d'exploration et d'analyse géologique au sein de la Society of Petroleum Engineers, section Gabon.",
    skills: ["Géologie", "Petrel", "Analyse"],
    score: 68,
    salary: "200 000 FCFA/mois",
    posted: "Il y a 2 semaines",
    missions: [
      "Analyser des données sismiques et géologiques",
      "Assister les ingénieurs dans l'interprétation de données",
      "Participer aux réunions techniques",
      "Rédiger des rapports d'étude",
    ],
    profile: [
      "Étudiant en Master de géosciences",
      "Connaissances des logiciels Petrel, Geoframe",
      "Bonne maîtrise de l'anglais technique",
      "Rigueur et curiosité scientifique",
    ],
    benefits: [
      "Gratification de stage",
      "Transport pris en charge",
      "Accès au réseau professionnel SPE",
      "Possibilité de prolongation",
    ],
  },
];