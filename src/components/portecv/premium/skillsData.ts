export const skillsData = {
  domains: [
    {
      name: "Informatique & Bureautique",
      icon: "Monitor",
      subdomains: [
        {
          name: "Suite Microsoft Office",
          skills: [
            {
              name: "Word",
              description: "Rapports, mémoires, mise en forme professionnelle",
              evidence: ["Cours SUP de Com"],
              certification: true,
              experienceMonths: 0,
              autodeclared: false,
            },
            {
              name: "Excel",
              description: "Tableaux croisés dynamiques, formules, analyse de données",
              evidence: ["Cours SUP de Com", "2 projets académiques", "Stage 3 mois"],
              certification: true,
              experienceMonths: 12,
              autodeclared: false,
            },
            {
              name: "PowerPoint",
              description: "Présentations dynamiques et supports visuels",
              evidence: ["Cours SUP de Com"],
              certification: true,
              experienceMonths: 0,
              autodeclared: false,
            },
          ],
        },
        {
          name: "Outils de Gestion & Collaboration",
          skills: [
            {
              name: "Trello",
              description: "Gestion de projets et plannings",
              evidence: ["Projet académique"],
              certification: false,
              experienceMonths: 0,
              autodeclared: true,
            },
            {
              name: "Canva",
              description: "Création de supports de communication",
              evidence: ["Stage"],
              certification: false,
              experienceMonths: 0,
              autodeclared: true,
            },
            {
              name: "Google Workspace",
              description: "Drive, Docs, Sheets collaboratifs",
              evidence: ["Cours SUP de Com"],
              certification: true,
              experienceMonths: 0,
              autodeclared: false,
            },
          ],
        },
      ],
    },
    {
      name: "Droit & Gestion",
      icon: "Briefcase",
      subdomains: [
        {
          name: "Droit Commercial",
          skills: [
            {
              name: "Contrats",
              description: "Rédaction et lecture de contrats",
              evidence: [],
              certification: false,
              experienceMonths: 0,
              autodeclared: true,
            },
          ],
        },
        {
          name: "Comptabilité & Finance",
          skills: [
            {
              name: "Comptabilité de base",
              description: "Journal, grand livre, bilan",
              evidence: ["Cours SUP de Com"],
              certification: true,
              experienceMonths: 0,
              autodeclared: false,
            },
          ],
        },
      ],
    },
  ],
  levelCalculation: {
    weights: {
      formation: 0.2,
      projects: 0.25,
      internship: 0.25,
      certification: 0.3,
    },
    autodeclaredPenalty: 0.5,
    notes:
      "Le niveau final est calculé automatiquement selon les preuves disponibles. Si compétence autodéclarée sans preuve, appliquer le coefficient de 0.5 sur le score.",
  },
};

export default skillsData;
