/** Articles du centre d'aide. Chaque article est un guide court, en étapes. */

export type HelpCategory = "demarrer" | "portecv" | "certification" | "recruteurs" | "ecoles" | "compte" | "paiement";

export const HELP_CATEGORIES: Record<HelpCategory, { label: string; description: string }> = {
  demarrer: { label: "Bien démarrer", description: "Créer un compte et faire ses premiers pas" },
  portecv: { label: "Mon PorteCV", description: "Créer, modifier et partager son PorteCV" },
  certification: { label: "Certification", description: "Prouver ses compétences avec son école" },
  recruteurs: { label: "Recruteurs", description: "CVthèque, offres et candidatures" },
  ecoles: { label: "Écoles", description: "Gérer ses étudiants et valider les compétences" },
  compte: { label: "Compte et sécurité", description: "Mot de passe, double authentification, données" },
  paiement: { label: "Paiement et factures", description: "Airtel Money, Mobicash et factures" },
};

export interface HelpArticle {
  slug: string;
  category: HelpCategory;
  title: string;
  summary: string;
  steps: string[];
  tips?: string[];
  links?: Array<{ label: string; to: string }>;
}

export const HELP_ARTICLES: HelpArticle[] = [
  {
    slug: "creer-un-compte",
    category: "demarrer",
    title: "Créer un compte PorteCV",
    summary: "Inscrivez-vous en moins d'une minute, en tant qu'étudiant, recruteur ou école.",
    steps: [
      "Cliquez sur « Se connecter » puis sur l'onglet « Inscription ».",
      "Choisissez votre profil : Étudiant, Recruteur ou École.",
      "Choisissez un avatar ou importez votre photo.",
      "Renseignez vos nom, e-mail et mot de passe, puis validez.",
      "Les étudiants peuvent aussi s'inscrire en un clic avec « S'inscrire avec Google ».",
      "Suivez ensuite le parcours de bienvenue : il vous guide jusqu'à votre premier résultat.",
    ],
    links: [{ label: "S'inscrire", to: "/auth?mode=signup" }],
  },
  {
    slug: "parcours-de-bienvenue",
    category: "demarrer",
    title: "Le parcours de bienvenue",
    summary: "Une liste d'étapes adaptée à votre profil pour bien configurer votre compte.",
    steps: [
      "Après l'inscription, vous arrivez sur la page « Bienvenue ».",
      "Chaque étape vous emmène au bon endroit : compléter votre profil, créer votre PorteCV, publier une offre…",
      "Les étapes terminées sont cochées automatiquement.",
      "Vous pouvez y revenir à tout moment depuis votre menu ou l'adresse /bienvenue.",
    ],
    links: [{ label: "Ouvrir le parcours", to: "/bienvenue" }],
  },
  {
    slug: "creer-son-portecv",
    category: "portecv",
    title: "Créer son PorteCV en 6 étapes",
    summary: "L'assistant vous guide de l'identité jusqu'au contact, avec un aperçu en direct.",
    steps: [
      "Allez dans « Mon PorteCV » et choisissez le modèle Medium ou Premium.",
      "Étape 1 : identité, photo, titre et description.",
      "Étape 2 : vidéo de présentation et langues parlées (extrait audio et transcription).",
      "Étape 3 : domaines professionnels et compétences avec leur score.",
      "Étape 4 : expériences, avec un résultat concret pour chacune.",
      "Étape 5 : documents (CV, diplômes, relevés, recommandations).",
      "Étape 6 : contact, WhatsApp et lien de prise de rendez-vous, puis publiez.",
    ],
    tips: ["L'aperçu à droite est exactement ce que verront les recruteurs, sur ordinateur et sur mobile.", "Votre brouillon est enregistré automatiquement."],
    links: [{ label: "Créer mon PorteCV", to: "/student/portecv/select" }],
  },
  {
    slug: "partager-son-portecv",
    category: "portecv",
    title: "Partager son PorteCV (lien et QR code)",
    summary: "Diffusez votre PorteCV partout où vous postulez.",
    steps: [
      "Depuis votre tableau de bord, copiez le lien de votre PorteCV.",
      "Téléchargez votre QR code et ajoutez-le à votre CV papier.",
      "Collez le lien dans vos candidatures, sur LinkedIn, WhatsApp et dans votre signature e-mail.",
    ],
  },
  {
    slug: "modifier-son-portecv",
    category: "portecv",
    title: "Modifier son PorteCV",
    summary: "Mettez à jour vos informations à tout moment.",
    steps: ["Ouvrez votre tableau de bord.", "Cliquez sur « Modifier » sur votre PorteCV.", "Faites vos changements et enregistrez : ils sont visibles immédiatement."],
  },
  {
    slug: "demander-une-certification",
    category: "certification",
    title: "Demander la certification d'une compétence",
    summary: "Faites valider vos compétences par votre école pour obtenir le badge.",
    steps: [
      "Vérifiez que votre compte est rattaché à votre école.",
      "Ajoutez une preuve à la compétence : attestation, projet, PDF ou image.",
      "Envoyez la demande de certification depuis « Certifications ».",
      "Votre école valide ou vous demande un complément ; vous êtes notifié dans les deux cas.",
    ],
    links: [{ label: "Mes certifications", to: "/student/certifications" }],
  },
  {
    slug: "trouver-des-candidats",
    category: "recruteurs",
    title: "Trouver des candidats dans la CVthèque",
    summary: "Filtrez les profils et contactez les bons candidats.",
    steps: [
      "Ouvrez la CVthèque.",
      "Filtrez par domaine, niveau d'études et disponibilité.",
      "Ouvrez un PorteCV : vidéo, langues, compétences et preuves.",
      "Ajoutez-le à vos favoris ou contactez le candidat (rendez-vous, WhatsApp, e-mail).",
    ],
    links: [{ label: "Ouvrir la CVthèque", to: "/cvtheque" }],
  },
  {
    slug: "publier-une-offre",
    category: "recruteurs",
    title: "Publier une offre d'emploi",
    summary: "Une annonce Basic gratuite ou Premium pour plus de visibilité.",
    steps: [
      "Cliquez sur « Publier une offre ».",
      "Renseignez le poste, le type de contrat, le lieu et la description.",
      "Choisissez Basic (gratuite) ou Premium (payée par mobile money).",
      "Suivez les candidatures reçues dans votre tableau de bord.",
    ],
    links: [{ label: "Publier une offre", to: "/recruiter/post-job" }, { label: "Tarifs recruteurs", to: "/tarifs?pour=recruteurs" }],
  },
  {
    slug: "importer-ses-etudiants",
    category: "ecoles",
    title: "Importer ses étudiants par CSV",
    summary: "Ajoutez une promotion entière en une seule fois.",
    steps: [
      "Dans l'espace école, ouvrez « Étudiants » puis « Importer ».",
      "Téléchargez le modèle de fichier CSV.",
      "Remplissez une ligne par étudiant (nom, prénom, e-mail, filière, niveau).",
      "Importez le fichier et vérifiez l'aperçu avant de valider.",
    ],
    links: [{ label: "Importer des étudiants", to: "/espace-ecole/etudiants/import" }],
  },
  {
    slug: "valider-des-competences",
    category: "ecoles",
    title: "Valider les compétences d'un étudiant",
    summary: "Traitez les demandes de certification de vos étudiants.",
    steps: ["Ouvrez « Certifications » dans l'espace école.", "Consultez la compétence, son score et la preuve jointe.", "Validez, ou demandez une preuve complémentaire avec un commentaire."],
    links: [{ label: "Certifications", to: "/espace-ecole/certifications" }],
  },
  {
    slug: "inviter-son-equipe",
    category: "ecoles",
    title: "Inviter son équipe",
    summary: "Donnez accès à vos collègues avec le bon niveau de droits.",
    steps: [
      "Ouvrez « Équipe » depuis votre menu.",
      "Saisissez l'e-mail de votre collègue et choisissez son rôle : Administrateur, Éditeur ou Lecteur.",
      "Il reçoit l'invitation et rejoint votre espace à sa prochaine connexion avec cette adresse.",
    ],
    tips: ["Administrateur : gère l'équipe et la facturation. Éditeur : travaille au quotidien. Lecteur : consulte seulement."],
    links: [{ label: "Gérer l'équipe", to: "/equipe" }],
  },
  {
    slug: "mot-de-passe-oublie",
    category: "compte",
    title: "J'ai oublié mon mot de passe",
    summary: "Recevez un lien pour en choisir un nouveau.",
    steps: ["Sur la page de connexion, cliquez sur « Mot de passe oublié ? ».", "Entrez l'adresse e-mail de votre compte.", "Ouvrez le lien reçu et choisissez un nouveau mot de passe."],
    links: [{ label: "Réinitialiser mon mot de passe", to: "/mot-de-passe-oublie" }],
  },
  {
    slug: "double-authentification",
    category: "compte",
    title: "Activer la double authentification",
    summary: "Protégez votre compte avec un code à 6 chiffres en plus du mot de passe.",
    steps: [
      "Installez une application d'authentification (Google Authenticator, Microsoft Authenticator…).",
      "Ouvrez Paramètres, onglet « Sécurité », puis « Activer la double authentification ».",
      "Scannez le QR code avec l'application.",
      "Saisissez le code à 6 chiffres affiché pour confirmer.",
    ],
    links: [{ label: "Paramètres de sécurité", to: "/settings?onglet=securite" }],
  },
  {
    slug: "mes-donnees",
    category: "compte",
    title: "Télécharger ou supprimer mes données",
    summary: "Vos droits sur vos données personnelles.",
    steps: [
      "Ouvrez Paramètres, onglet « Compte ».",
      "« Télécharger mes données » génère un fichier avec les informations de votre compte.",
      "« Supprimer mon compte » envoie une demande de suppression traitée sous 30 jours.",
    ],
    links: [{ label: "Politique de confidentialité", to: "/privacy" }],
  },
  {
    slug: "payer-par-mobile-money",
    category: "paiement",
    title: "Payer avec Airtel Money ou Mobicash",
    summary: "Le paiement se fait uniquement par mobile money, sans carte bancaire.",
    steps: [
      "Ajoutez une annonce Premium ou un pack de CV à votre panier.",
      "Ouvrez le panier et choisissez Airtel Money (numéro en 07) ou Mobicash (numéro en 06).",
      "Saisissez votre numéro : une demande de paiement arrive sur votre téléphone.",
      "Validez avec votre code secret. La commande passe en « payée » et la facture est disponible.",
    ],
    tips: ["Gardez assez de solde, frais de l'opérateur compris."],
    links: [{ label: "Voir les tarifs", to: "/tarifs" }],
  },
  {
    slug: "factures",
    category: "paiement",
    title: "Retrouver et imprimer mes factures",
    summary: "Toutes vos factures sont dans la rubrique Facturation.",
    steps: ["Ouvrez « Facturation » depuis votre menu.", "Cliquez sur « Facture » à côté d'une commande.", "Imprimez-la ou enregistrez-la en PDF depuis la fenêtre d'impression."],
    links: [{ label: "Facturation", to: "/facturation" }],
  },
];
