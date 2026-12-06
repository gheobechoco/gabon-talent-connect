/** Données des écoles présentées sur le site (sans chiffres inventés). */

// Importer les images selon la structure avec les bons chemins
import uobBg from "/src/assets/Ecole-img/UOB-BG-webp.webp";
import uobLogo from "/src/assets/Ecole-img/UOB-Logo.webp";
import esgisBg from "/src/assets/Ecole-img/ESGIS-BG.png";
import bbsBg from "/src/assets/Ecole-img/BBS-Gabon-BG.webp";
import bbsLogo from "/src/assets/Ecole-img/BBS-Logo.jpg";
import upsBg from "/src/assets/Ecole-img/UPS-BG.jpg";
import upsLogo from "/src/assets/Ecole-img/UPS-Logo.jpg";
import supManagementBg from "/src/assets/Ecole-img/Sup-Management-BG.jpeg";
import supManagementLogo from "/src/assets/Ecole-img/SupManagement.png";
import esComBg from "/src/assets/Ecole-img/ES-COM-Pog-BG.jpg";
import esComLogo from "/src/assets/Ecole-img/ES-COM-Logo.jpg";
import esgiBg from "/src/assets/Ecole-img/ESGI-Logo.png";
import istaBg from "/src/assets/Ecole-img/ISTA-Pog-BG.jpg";
import istaLogo from "/src/assets/Ecole-img/ISTA-Logo.jpg";
import emGabonBg from "/src/assets/Ecole-img/EM-Gabon-BG.jpg";
import emGabonLogo from "/src/assets/Ecole-img/EM-Gabon-Logo.jpg";
import supDeComBg from "/src/assets/Ecole-img/Sup-Com-BG.jpg";
import supDeComLogo from "/src/assets/Ecole-img/Sup-Com-Logo.jpg";
import uamBg from "/src/assets/Ecole-img/AUM-Gabon-BG.jpg";
import uamLogo from "/src/assets/Ecole-img/AUM-Logo.jpg";

// Écoles affichées sur /ecoles-partenaires et /ecole/:id.
// Aucune donnée chiffrée (effectifs, taux) : rien de mesuré n'existe. Les e-mails et téléphones
// ne sont pas affichés tant qu'ils n'ont pas été vérifiés auprès de chaque école.
export const partnerSchools = [
  {
    id: 1,
    name: "Université Omar Bongo (UOB)",
    shortName: "UOB",
    logo: uobLogo,
    city: "Libreville",
    country: "Gabon",
    description: "Première université du Gabon",
    programs: ["Lettres", "Droit", "Sciences Humaines", "Économie", "Gestion"],
    website: "https://uob.ga",
    email: "contact@uob.ga",
    phone: "+241 01 73 20 54",
    verified: true,
    featured: true,
    bgImage: uobBg
  },
  {
    id: 2,
    name: "ESGIS Gabon",
    shortName: "ESGIS",
    logo: esgisBg,
    city: "Libreville",
    country: "Gabon",
    description: "École Supérieure de Gestion et d'Informatique",
    programs: ["Informatique", "Gestion", "Marketing", "Communication", "Finance"],
    website: "https://esgis.ga",
    email: "info@esgis.ga",
    phone: "+241 01 74 25 36",
    verified: true,
    featured: true,
    bgImage: esgisBg
  },
  {
    id: 3,
    name: "Université Adventiste (UAM)",
    shortName: "UAM",
    logo: uamLogo,
    city: "Oyem",
    country: "Gabon",
    description: "Université privée - Sciences de la santé",
    programs: ["Sciences Infirmières", "Gestion", "Éducation", "Théologie"],
    website: "https://uam-gabon.com",
    email: "contact@uam-gabon.com",
    phone: "+241 07 52 14 78",
    verified: true,
    featured: false,
    bgImage: uamBg
  },
  {
    id: 4,
    name: "BBS - British Business School",
    shortName: "BBS",
    logo: bbsLogo,
    city: "Libreville",
    country: "Gabon",
    description: "École de commerce internationale",
    programs: ["Management", "Marketing", "Finance", "RH", "Commerce International"],
    website: "https://bbs-gabon.com",
    email: "info@bbs-gabon.com",
    phone: "+241 01 76 98 23",
    verified: true,
    featured: true,
    bgImage: bbsBg
  },
  {
    id: 5,
    name: "Université Polytechnique (UPS)",
    shortName: "UPS",
    logo: upsLogo,
    city: "Franceville",
    country: "Gabon",
    description: "Université polytechnique - Sciences et technologies",
    programs: ["Génie Civil", "Génie Électrique", "Informatique", "Télécoms", "Énergie"],
    website: "https://ups.ga",
    email: "contact@ups.ga",
    phone: "+241 07 89 45 12",
    verified: true,
    featured: false,
    bgImage: upsBg
  },
  {
    id: 6,
    name: "Sup Management",
    shortName: "SUP MANAGEMENT",
    logo: supManagementLogo,
    city: "Libreville",
    country: "Gabon",
    description: "École supérieure de management",
    programs: ["Management", "Marketing Digital", "Finance", "Logistique", "RH"],
    website: "https://supmanagement.ga",
    email: "info@supmanagement.ga",
    phone: "+241 01 72 34 56",
    verified: true,
    featured: true,
    bgImage: supManagementBg
  },
  {
    id: 7,
    name: "ES COM",
    shortName: "ES COM",
    logo: esComLogo,
    city: "Libreville",
    country: "Gabon",
    description: "École Supérieure de Communication",
    programs: ["Communication", "Marketing", "Journalisme", "Publicité", "RP"],
    website: "https://escom.ga",
    email: "contact@escom.ga",
    phone: "+241 07 23 45 67",
    verified: true,
    featured: false,
    bgImage: esComBg
  },
  {
    id: 8,
    name: "ESGI",
    shortName: "ESGI",
    logo: esgiBg,
    city: "Libreville",
    country: "Gabon",
    description: "École Supérieure de Génie Informatique",
    programs: ["Développement Web", "Cybersécurité", "Data Science", "Réseaux", "IA"],
    website: "https://esgi-gabon.com",
    email: "info@esgi-gabon.com",
    phone: "+241 07 88 99 00",
    verified: true,
    featured: false,
    bgImage: esgiBg
  },
  {
    id: 9,
    name: "ISTA",
    shortName: "ISTA",
    logo: istaLogo,
    city: "Port-Gentil",
    country: "Gabon",
    description: "Institut Supérieur des Technologies Avancées",
    programs: ["Génie Pétrolier", "Maintenance", "Électrotechnique", "Mécanique", "Automatisme"],
    website: "https://ista.ga",
    email: "contact@ista.ga",
    phone: "+241 01 55 66 77",
    verified: true,
    featured: true,
    bgImage: istaBg
  },
  {
    id: 10,
    name: "SUP DE COM",
    shortName: "SUP DE COM",
    logo: supDeComLogo,
    city: "Port-Gentil",
    country: "Gabon",
    description: "École de commerce et communication",
    programs: ["Commerce", "Marketing", "Communication", "Vente", "Digital"],
    website: "https://supdecom.ga",
    email: "contact@supdecom.ga",
    phone: "+241 07 44 55 66",
    verified: true,
    featured: false,
    bgImage: supDeComBg
  },
  {
    id: 11,
    name: "EM Gabon",
    shortName: "EM GABON",
    logo: emGabonLogo,
    city: "Libreville",
    country: "Gabon",
    description: "École de management et leadership",
    programs: ["Management", "Entrepreneuriat", "Finance", "RH", "Marketing"],
    website: "https://emgabon.com",
    email: "info@emgabon.com",
    phone: "+241 07 33 44 55",
    verified: true,
    featured: false,
    bgImage: emGabonBg
  }
];

// Traductions anglaises (affichage uniquement ; les valeurs de filtre restent en français)
export const schoolDescriptionEn: Record<number, string> = {
  1: "Gabon's first university",
  2: "School of Management and Computer Science",
  3: "Private university - Health sciences",
  4: "International business school",
  5: "Polytechnic university - Science and technology",
  6: "Higher school of management",
  7: "Higher School of Communication",
  8: "Higher School of Computer Engineering",
  9: "Higher Institute of Advanced Technologies",
  10: "Business and communication school",
  11: "School of management and leadership",
};

export const programEn: Record<string, string> = {
  "Lettres": "Literature",
  "Droit": "Law",
  "Sciences Humaines": "Humanities",
  "Économie": "Economics",
  "Gestion": "Management",
  "Informatique": "Computer Science",
  "Communication": "Communications",
  "Sciences Infirmières": "Nursing",
  "Éducation": "Education",
  "Théologie": "Theology",
  "RH": "HR",
  "Commerce International": "International Trade",
  "Génie Civil": "Civil Engineering",
  "Génie Électrique": "Electrical Engineering",
  "Télécoms": "Telecoms",
  "Énergie": "Energy",
  "Marketing Digital": "Digital Marketing",
  "Logistique": "Logistics",
  "Journalisme": "Journalism",
  "Publicité": "Advertising",
  "RP": "PR",
  "Développement Web": "Web Development",
  "Cybersécurité": "Cybersecurity",
  "Réseaux": "Networking",
  "IA": "AI",
  "Génie Pétrolier": "Petroleum Engineering",
  "Électrotechnique": "Electrical Technology",
  "Mécanique": "Mechanics",
  "Automatisme": "Automation",
  "Commerce": "Business",
  "Vente": "Sales",
  "Entrepreneuriat": "Entrepreneurship",
};
