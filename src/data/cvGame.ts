/**
 * Contenu du jeu « Recruteur d'un jour » (espace étudiant).
 * Pour chaque offre, des lignes de CV : `keep` = renforce la candidature pour CETTE offre,
 * sinon la ligne l'affaiblit (hors sujet, vague, risquée ou non professionnelle).
 * `why` explique la règle : le jeu sert à apprendre à écrire un meilleur PorteCV.
 */
export type L = [fr: string, en: string];

export interface GameCard { text: L; keep: boolean; why: L }
export interface GameOffer { id: string; title: L; company: string; city: string; needs: L[]; cards: GameCard[] }

export const GAME_OFFERS: GameOffer[] = [
  {
    id: "marketing",
    title: ["Stage assistant(e) marketing digital", "Digital marketing assistant internship"],
    company: "Agence Okoumé Digital", city: "Libreville",
    needs: [["Réseaux sociaux", "Social media"], ["Création de contenu", "Content creation"], ["Analyse des résultats", "Results analysis"]],
    cards: [
      { keep: true, text: ["Animation de la page Facebook du BDE : 2 300 abonnés gagnés en 6 mois", "Ran the student union Facebook page: 2,300 followers gained in 6 months"], why: ["Résultat chiffré et directement lié au poste : c'est exactement ce que cherche le recruteur.", "Quantified result directly tied to the job: exactly what the recruiter wants."] },
      { keep: false, text: ["Passionné(e) par les réseaux sociaux", "Passionate about social media"], why: ["Tout le monde l'écrit. Sans preuve, la phrase ne dit rien : remplacez-la par un résultat.", "Everyone writes it. Without proof it says nothing: replace it with a result."] },
      { keep: true, text: ["Montage de 12 vidéos courtes (CapCut) pour une boutique de Nzeng-Ayong", "Edited 12 short videos (CapCut) for a shop in Nzeng-Ayong"], why: ["Compétence concrète, outil cité, cas réel : crédible et vérifiable.", "Concrete skill, named tool, real case: credible and checkable."] },
      { keep: false, text: ["Permis de pêche en eau douce", "Freshwater fishing licence"], why: ["Hors sujet pour ce poste. Chaque ligne inutile dilue les lignes fortes.", "Off-topic for this job. Every useless line dilutes the strong ones."] },
      { keep: true, text: ["Lecture des statistiques Meta Business Suite et rapport mensuel", "Read Meta Business Suite insights and wrote a monthly report"], why: ["« Analyse des résultats » fait partie des besoins de l'offre.", "“Results analysis” is one of the job's needs."] },
      { keep: false, text: ["Maîtrise de Word (débutant)", "Word skills (beginner)"], why: ["« Maîtrise » et « débutant » se contredisent, et Word n'est pas demandé.", "“Skills” at “beginner” level undermines you, and Word isn't required."] },
      { keep: false, text: ["Adresse e-mail : bogosse241@…", "E-mail: hotguy241@…"], why: ["Une adresse peu professionnelle fait trier le CV en quelques secondes. Utilisez prénom.nom.", "An unprofessional address gets the CV discarded in seconds. Use firstname.lastname."] },
      { keep: true, text: ["Certificat Google « Les bases du marketing numérique »", "Google “Fundamentals of Digital Marketing” certificate"], why: ["Certification reconnue, en lien direct avec l'offre.", "Recognised certification, directly related to the job."] },
    ],
  },
  {
    id: "maintenance",
    title: ["Technicien(ne) de maintenance industrielle", "Industrial maintenance technician"],
    company: "Ogooué Industrie", city: "Port-Gentil",
    needs: [["Mécanique et électricité", "Mechanics and electrical"], ["Sécurité HSE", "HSE safety"], ["Lecture de plans", "Reading drawings"]],
    cards: [
      { keep: true, text: ["Stage de 3 mois : maintenance préventive de 14 pompes centrifuges", "3-month internship: preventive maintenance on 14 centrifugal pumps"], why: ["Expérience précise, volume chiffré, vocabulaire du métier.", "Precise experience, quantified, trade vocabulary."] },
      { keep: true, text: ["Habilitation électrique B1V", "B1V electrical clearance"], why: ["Sur un site industriel, une habilitation valide est souvent obligatoire.", "On an industrial site, a valid clearance is often mandatory."] },
      { keep: false, text: ["Je suis quelqu'un de dynamique et motivé", "I am a dynamic and motivated person"], why: ["Qualité affirmée sans preuve. Montrez-la par un fait (ex. : zéro accident sur le stage).", "A claim without proof. Show it with a fact (e.g. zero incidents during the internship)."] },
      { keep: true, text: ["Formation SST (sauveteur secouriste du travail) à jour", "Up-to-date workplace first-aid (SST) training"], why: ["La sécurité HSE est un besoin clé de l'offre.", "HSE safety is a key need of the job."] },
      { keep: false, text: ["Photo en tenue de soirée, lunettes de soleil", "Photo in evening wear with sunglasses"], why: ["La photo doit être neutre et professionnelle, ou absente.", "The photo must be neutral and professional, or absent."] },
      { keep: true, text: ["Lecture de schémas P&ID et de plans mécaniques", "Reading P&ID diagrams and mechanical drawings"], why: ["Répond mot pour mot à « lecture de plans ».", "Matches “reading drawings” word for word."] },
      { keep: false, text: ["Loisirs : sorties, musique, dormir", "Hobbies: going out, music, sleeping"], why: ["Les loisirs ne servent que s'ils montrent une qualité utile (bricolage, sport d'équipe…).", "Hobbies only help if they show a useful quality (DIY, team sport…)."] },
      { keep: false, text: ["Références : disponibles sur demande", "References: available on request"], why: ["Phrase inutile : mettez un vrai contact de maître de stage, ou rien.", "A wasted line: give a real internship supervisor contact, or nothing."] },
    ],
  },
  {
    id: "compta",
    title: ["Assistant(e) comptable", "Accounting assistant"],
    company: "Cabinet Mbigou & Associés", city: "Libreville",
    needs: [["Saisie comptable", "Bookkeeping"], ["Excel", "Excel"], ["Rigueur", "Accuracy"]],
    cards: [
      { keep: true, text: ["Saisie de 600 pièces comptables sur Sage pour une PME (stage)", "Entered 600 accounting documents in Sage for an SME (internship)"], why: ["Logiciel cité, volume chiffré : la compétence est prouvée.", "Named software, quantified volume: the skill is proven."] },
      { keep: true, text: ["Rapprochements bancaires mensuels sans écart sur 4 mois", "Monthly bank reconciliations with zero discrepancy over 4 months"], why: ["« Sans écart » prouve la rigueur mieux que le mot « rigoureux ».", "“Zero discrepancy” proves accuracy better than the word “rigorous”."] },
      { keep: false, text: ["Licence en compta (mention passable), 2019-2024", "Accounting degree (pass), 2019-2024"], why: ["Abréviation familière et trou visible (5 ans pour une licence) : soyez précis et expliquez le parcours.", "Casual abbreviation and a visible gap (5 years for a 3-year degree): be precise and explain it."] },
      { keep: true, text: ["Excel : tableaux croisés dynamiques, RECHERCHEV, graphiques", "Excel: pivot tables, VLOOKUP, charts"], why: ["Des fonctions précises valent mieux que « bon niveau Excel ».", "Specific functions beat “good Excel skills”."] },
      { keep: false, text: ["Trilingue : français, anglais, espagnol (notions)", "Trilingual: French, English, Spanish (basics)"], why: ["« Trilingue » avec des « notions » est exagéré. Indiquez le niveau réel (A2, B1…).", "“Trilingual” with “basics” is an overstatement. State the real level (A2, B1…)."] },
      { keep: false, text: ["Motif de départ du stage : mésentente avec le chef", "Reason for leaving the internship: conflict with the boss"], why: ["Ne mettez jamais un conflit dans un CV : on en parle, si besoin, en entretien.", "Never put a conflict on a CV: discuss it in the interview if needed."] },
      { keep: true, text: ["Trésorier(ère) de l'association des étudiants : budget de 3 M FCFA suivi sur Excel", "Student association treasurer: tracked a 3M FCFA budget in Excel"], why: ["Expérience associative en rapport direct avec la comptabilité.", "Association experience directly related to accounting."] },
      { keep: false, text: ["Numéro de CNI et date d'expiration", "ID card number and expiry date"], why: ["Donnée personnelle sensible, inutile au tri : ne la donnez qu'à l'embauche.", "Sensitive personal data, useless for screening: only share it when hired."] },
    ],
  },
  {
    id: "dev",
    title: ["Développeur(se) web junior", "Junior web developer"],
    company: "Startup Ndjobi Pay", city: "Libreville / télétravail",
    needs: [["JavaScript / React", "JavaScript / React"], ["Git", "Git"], ["Projets concrets", "Real projects"]],
    cards: [
      { keep: true, text: ["Application de suivi de cotisations (React + Supabase), 40 utilisateurs", "Contribution-tracking app (React + Supabase), 40 users"], why: ["Projet réel, technologies demandées, utilisateurs : preuve idéale.", "Real project, required stack, actual users: ideal proof."] },
      { keep: true, text: ["Lien GitHub avec historique de commits sur 12 mois", "GitHub link with 12 months of commit history"], why: ["Le recruteur peut vérifier votre travail et votre régularité avec Git.", "The recruiter can check your work and consistency with Git."] },
      { keep: false, text: ["Expert en 15 langages de programmation", "Expert in 15 programming languages"], why: ["Irréaliste pour un profil junior : cela fait douter du reste. Citez 2-3 langages maîtrisés.", "Unrealistic for a junior: it casts doubt on the rest. Name 2-3 languages you master."] },
      { keep: true, text: ["Formation Ecole 241 : 6 mois, projet final noté 17/20", "Ecole 241 bootcamp: 6 months, final project graded 17/20"], why: ["Formation identifiable et résultat mesurable.", "Identifiable training and a measurable result."] },
      { keep: false, text: ["Barre de compétence « HTML ★★★★★ »", "Skill bar “HTML ★★★★★”"], why: ["Les étoiles ne veulent rien dire. Préférez un projet qui montre la compétence.", "Stars mean nothing. Prefer a project that shows the skill."] },
      { keep: false, text: ["Objectif : trouver un emploi stable et bien payé", "Objective: find a stable, well-paid job"], why: ["Parle de vous, pas de ce que vous apportez. Dites ce que vous voulez construire.", "It's about you, not what you bring. Say what you want to build."] },
      { keep: true, text: ["Correction de 5 bugs acceptés sur un projet open source", "5 accepted bug fixes on an open-source project"], why: ["Montre que vous savez lire du code existant et travailler avec d'autres.", "Shows you can read existing code and work with others."] },
      { keep: false, text: ["CV de 4 pages avec toutes mes notes de lycée", "4-page CV with all my high-school grades"], why: ["Une page suffit pour un junior. Le lycée n'intéresse plus le recruteur.", "One page is enough for a junior. High school no longer matters to the recruiter."] },
    ],
  },
];

/** Conseils affichés en fin de partie (révélés avec l'effet Spoiler) */
export const GAME_TIPS: L[] = [
  ["Un chiffre vaut mieux qu'un adjectif : « 2 300 abonnés » bat « très bon en réseaux sociaux ».", "A number beats an adjective: “2,300 followers” beats “great at social media”."],
  ["Adaptez le CV à chaque offre : reprenez les mots de l'annonce quand ils sont vrais pour vous.", "Tailor the CV to each job: reuse the ad's words when they are true for you."],
  ["Une ligne inutile affaiblit les lignes fortes. Dans le doute, supprimez.", "A useless line weakens the strong ones. When in doubt, cut it."],
  ["Faites certifier vos compétences par votre école sur PorteCV : c'est la preuve que les autres n'ont pas.", "Get your skills certified by your school on PorteCV: it's proof others don't have."],
];

export const ROUND_SECONDS = 75;
