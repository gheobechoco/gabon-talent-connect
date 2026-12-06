/** Articles du centre d'aide. Chaque article est un guide court, en étapes. */

import { PAYMENT_RECEIVERS, PAYMENT_REVIEW_DELAY_EN, PAYMENT_REVIEW_DELAY_FR } from "@/data/company";

const AIRTEL_NUMBER = PAYMENT_RECEIVERS.airtel_money?.display ?? "";

export type HelpCategory = "demarrer" | "portecv" | "certification" | "recruteurs" | "ecoles" | "compte" | "paiement";

export const HELP_CATEGORIES: Record<HelpCategory, { label: string; description: string }> = {
  demarrer: { label: "Bien démarrer", description: "Créer un compte et faire ses premiers pas" },
  portecv: { label: "Mon PorteCV", description: "Créer, modifier et partager son PorteCV" },
  certification: { label: "Certification", description: "Prouver ses compétences avec son école" },
  recruteurs: { label: "Recruteurs", description: "CVthèque, offres et candidatures" },
  ecoles: { label: "Écoles", description: "Gérer ses étudiants et valider les compétences" },
  compte: { label: "Compte et sécurité", description: "Mot de passe, double authentification, données" },
  paiement: { label: "Paiement et factures", description: "Airtel Money (Moov Money bientôt) et factures" },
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
    title: "Payer avec Airtel Money",
    summary: "Le paiement se fait par transfert Airtel Money, sans carte bancaire. Moov Money arrive bientôt.",
    steps: [
      "Ajoutez une annonce Premium ou un pack de profils certifiés à votre panier, puis validez la commande.",
      `Envoyez le montant exact par Airtel Money au ${AIRTEL_NUMBER}.`,
      "Saisissez l'identifiant de transaction reçu par SMS dans votre commande.",
      `L'équipe PorteCV vérifie le paiement et valide la commande ${PAYMENT_REVIEW_DELAY_FR}. Vos crédits ou votre annonce sont alors activés et la facture est disponible dans Facturation.`,
    ],
    tips: ["Gardez assez de solde, frais de l'opérateur compris.", "Tant qu'elle n'est pas validée, vous pouvez annuler la commande depuis Facturation."],
    links: [{ label: "Voir les tarifs", to: "/tarifs" }, { label: "Conditions de vente", to: "/cgv" }],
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

/* ───────────────────────── English version ───────────────────────── */

export const HELP_CATEGORIES_EN: Record<HelpCategory, { label: string; description: string }> = {
  demarrer: { label: "Getting started", description: "Create an account and take your first steps" },
  portecv: { label: "My PorteCV", description: "Create, edit and share your PorteCV" },
  certification: { label: "Certification", description: "Prove your skills with your school" },
  recruteurs: { label: "Recruiters", description: "CV library, job offers and applications" },
  ecoles: { label: "Schools", description: "Manage your students and validate skills" },
  compte: { label: "Account and security", description: "Password, two-factor authentication, data" },
  paiement: { label: "Payment and invoices", description: "Airtel Money (Moov Money coming soon) and invoices" },
};

type HelpArticleEn = Omit<HelpArticle, "slug" | "category" | "links"> & { links?: string[] };

const HELP_ARTICLES_EN: Record<string, HelpArticleEn> = {
  "creer-un-compte": {
    title: "Create a PorteCV account",
    summary: "Sign up in under a minute as a student, recruiter or school.",
    steps: [
      "Click \"Log in\", then the \"Sign up\" tab.",
      "Choose your profile: Student, Recruiter or School.",
      "Pick an avatar or upload your photo.",
      "Enter your name, email and password, then confirm.",
      "Students can also sign up in one click with \"Sign up with Google\".",
      "Then follow the welcome journey: it guides you to your first result.",
    ],
    links: ["Sign up"],
  },
  "parcours-de-bienvenue": {
    title: "The welcome journey",
    summary: "A checklist tailored to your profile to set up your account properly.",
    steps: [
      "After signing up, you land on the \"Welcome\" page.",
      "Each step takes you to the right place: complete your profile, create your PorteCV, post a job offer…",
      "Completed steps are ticked automatically.",
      "You can come back to it at any time from your menu or at /bienvenue.",
    ],
    links: ["Open the journey"],
  },
  "creer-son-portecv": {
    title: "Create your PorteCV in 6 steps",
    summary: "The wizard guides you from your identity to your contact details, with a live preview.",
    steps: [
      "Go to \"My PorteCV\" and choose the Medium or Premium template.",
      "Step 1: identity, photo, headline and description.",
      "Step 2: introduction video and spoken languages (audio clip and transcript).",
      "Step 3: professional fields and skills with their score.",
      "Step 4: experience, with a concrete result for each one.",
      "Step 5: documents (CV, diplomas, transcripts, references).",
      "Step 6: contact details, WhatsApp and booking link, then publish.",
    ],
    tips: ["The preview on the right is exactly what recruiters will see, on desktop and mobile.", "Your draft is saved automatically."],
    links: ["Create my PorteCV"],
  },
  "partager-son-portecv": {
    title: "Share your PorteCV (link and QR code)",
    summary: "Spread your PorteCV everywhere you apply.",
    steps: [
      "From your dashboard, copy your PorteCV link.",
      "Download your QR code and add it to your paper CV.",
      "Paste the link into your applications, on LinkedIn, WhatsApp and in your email signature.",
    ],
  },
  "modifier-son-portecv": {
    title: "Edit your PorteCV",
    summary: "Update your information at any time.",
    steps: ["Open your dashboard.", "Click \"Edit\" on your PorteCV.", "Make your changes and save: they are visible immediately."],
  },
  "demander-une-certification": {
    title: "Request certification of a skill",
    summary: "Have your school validate your skills to earn the badge.",
    steps: [
      "Check that your account is linked to your school.",
      "Add proof to the skill: certificate, project, PDF or image.",
      "Submit the certification request from \"Certifications\".",
      "Your school approves it or asks for more evidence; you are notified either way.",
    ],
    links: ["My certifications"],
  },
  "trouver-des-candidats": {
    title: "Find candidates in the CV library",
    summary: "Filter profiles and contact the right candidates.",
    steps: [
      "Open the CV library.",
      "Filter by field, education level and availability.",
      "Open a PorteCV: video, languages, skills and proof.",
      "Add it to your favourites or contact the candidate (appointment, WhatsApp, email).",
    ],
    links: ["Open the CV library"],
  },
  "publier-une-offre": {
    title: "Post a job offer",
    summary: "A free Basic listing or a Premium one for more visibility.",
    steps: [
      "Click \"Post a job\".",
      "Enter the position, contract type, location and description.",
      "Choose Basic (free) or Premium (paid by mobile money).",
      "Track the applications you receive in your dashboard.",
    ],
    links: ["Post a job", "Recruiter pricing"],
  },
  "importer-ses-etudiants": {
    title: "Import your students by CSV",
    summary: "Add an entire class in one go.",
    steps: [
      "In the school area, open \"Students\" then \"Import\".",
      "Download the CSV file template.",
      "Fill in one row per student (last name, first name, email, programme, level).",
      "Upload the file and check the preview before confirming.",
    ],
    links: ["Import students"],
  },
  "valider-des-competences": {
    title: "Validate a student's skills",
    summary: "Process your students' certification requests.",
    steps: ["Open \"Certifications\" in the school area.", "Review the skill, its score and the attached proof.", "Approve it, or request additional proof with a comment."],
    links: ["Certifications"],
  },
  "inviter-son-equipe": {
    title: "Invite your team",
    summary: "Give your colleagues access with the right level of permissions.",
    steps: [
      "Open \"Team\" from your menu.",
      "Enter your colleague's email and choose their role: Administrator, Editor or Viewer.",
      "They receive the invitation and join your workspace the next time they log in with that address.",
    ],
    tips: ["Administrator: manages the team and billing. Editor: works day to day. Viewer: read-only access."],
    links: ["Manage the team"],
  },
  "mot-de-passe-oublie": {
    title: "I forgot my password",
    summary: "Receive a link to choose a new one.",
    steps: ["On the login page, click \"Forgot password?\".", "Enter your account's email address.", "Open the link you receive and choose a new password."],
    links: ["Reset my password"],
  },
  "double-authentification": {
    title: "Enable two-factor authentication",
    summary: "Protect your account with a 6-digit code in addition to your password.",
    steps: [
      "Install an authenticator app (Google Authenticator, Microsoft Authenticator…).",
      "Open Settings, \"Security\" tab, then \"Enable two-factor authentication\".",
      "Scan the QR code with the app.",
      "Enter the 6-digit code shown to confirm.",
    ],
    links: ["Security settings"],
  },
  "mes-donnees": {
    title: "Download or delete my data",
    summary: "Your rights over your personal data.",
    steps: [
      "Open Settings, \"Account\" tab.",
      "\"Download my data\" generates a file with your account information.",
      "\"Delete my account\" sends a deletion request, processed within 30 days.",
    ],
    links: ["Privacy policy"],
  },
  "payer-par-mobile-money": {
    title: "Pay with Airtel Money",
    summary: "Payment is by Airtel Money transfer, no bank card needed. Moov Money is coming soon.",
    steps: [
      "Add a Premium listing or a CV pack to your cart, then place the order.",
      `Send the exact amount by Airtel Money to ${AIRTEL_NUMBER}.`,
      "Enter the transaction ID you received by SMS in your order.",
      `The PorteCV team checks the payment and validates the order ${PAYMENT_REVIEW_DELAY_EN}. Your credits or listing are then activated and the invoice is available under Billing.`,
    ],
    tips: ["Keep enough balance to cover the operator's fees.", "Until it is validated, you can cancel the order from Billing."],
    links: ["See pricing", "Terms of sale"],
  },
  factures: {
    title: "Find and print my invoices",
    summary: "All your invoices are in the Billing section.",
    steps: ["Open \"Billing\" from your menu.", "Click \"Invoice\" next to an order.", "Print it or save it as a PDF from the print dialog."],
    links: ["Billing"],
  },
};

export const getHelpCategories = (lang: string) => (lang === "en" ? HELP_CATEGORIES_EN : HELP_CATEGORIES);

export const getHelpArticles = (lang: string): HelpArticle[] => {
  if (lang !== "en") return HELP_ARTICLES;
  return HELP_ARTICLES.map((a) => {
    const en = HELP_ARTICLES_EN[a.slug];
    if (!en) return a;
    return {
      ...a,
      title: en.title,
      summary: en.summary,
      steps: en.steps,
      tips: en.tips ?? a.tips,
      links: a.links?.map((l, i) => ({ ...l, label: en.links?.[i] ?? l.label })),
    };
  });
};
