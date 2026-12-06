# Job boards généralistes au Gabon : Emploi.ga, TrouVail, Jobartis Gabon, TAF Gabon

Pages consultées le 2026-12-06 (sites, bundle JS public et config publique de TAF Gabon). Tous les montants sont en FCFA. "Non trouvé" signifie que la donnée n'a pas été trouvée.

## Offre aux candidats et aux recruteurs (CVthèque, annonces, CV builder, alertes, suivi, vérification, matching, appli)

### Takeaway
Emploi.ga est le seul job board complet et actif : CVthèque, alertes, suivi des candidatures, appli Android. TAF Gabon, plateforme récente, est la plus riche fonctionnellement : CV builder, matching IA, badges, vérification payante des recruteurs, appels d'offres et stages. TrouVail se présente comme une appli mobile, mais son appli n'est pas encore publiée et sa recherche d'offres paraît vide. Jobartis.ga semble dormant. Aucun des quatre ne certifie les diplômes ou les compétences des candidats.

### Cited Findings
**Emploi.ga**
- Recherche par métier, secteur et région (Libreville, Port-Gentil, Franceville…), inscription candidat avec dépôt de CV, alertes email, CVthèque consultable par les recruteurs. Côté recruteur : publication d'annonces, "Trouver des CV", "Packs CV" et "Packs annonces" — [emploi.ga](https://www.emploi.ga)
- Suivi des candidatures ("Candidatures envoyées" avec l'étape du recrutement) et dossiers d'offres sauvegardées. Pour postuler, le profil doit être rempli à au moins 70 % et un CV Word ou PDF joint. Côté recruteur, trois niveaux de confidentialité des CV : les crédits CV servent à la recherche, et l'achat d'un CV révèle le nom et les coordonnées du candidat. Réponses types envoyables aux candidats — [FAQ emploi.ga](https://www.emploi.ga/questions-frequemment-posees-faq)
- CGV : 10 accès CVthèque par membre recruteur, plafond de 75 annonces en ligne, annonce valable 60 jours, mise en avant pendant 1 mois, services utilisables pendant 1 an — [CGV emploi.ga](https://www.emploi.ga/conditions-generales-vente-utilisation)
- Appli Android "AfricaTalents: Emplois Afrique" (com.africawork.mobile). Aucun lien iOS sur le site — [emploi.ga](https://www.emploi.ga) ; [Google Play](https://play.google.com/store/apps/details?id=com.africawork.mobile&hl=fr) (nombre de téléchargements, note et avis non lisibles : non trouvé)
- Aucune mention d'une vérification des diplômes ou des compétences — [FAQ](https://www.emploi.ga/questions-frequemment-posees-faq)

**TrouVail (trouvail.ga)**
- Recherche d'offres, candidature avec un CV enregistré, suivi des candidatures et des entretiens, messagerie avec les recruteurs, notifications. Les offres affichent une fourchette de salaire en FCFA (ex. "800 000 – 1 200 000 FCFA") — [trouvail.ga](https://www.trouvail.ga)
- Les badges App Store et Google Play portent la mention "Bientôt" : l'appli n'est pas encore téléchargeable — [trouvail.ga](https://www.trouvail.ga)
- Filtres de la recherche : titre, pays, région, ville, expérience, contrat, horaire, niveau de carrière, niveau d'études, genre, secteur, compétence, employeur, fourchette de salaire. Il n'y a pas de filtre "province" à proprement parler ; le filtre le plus proche est "région" — [trouvail.ga/search-jobs](https://www.trouvail.ga/search-jobs)
- Le compte recruteur doit être validé avant toute publication. Création de CV disponible côté candidat — [trouvail.ga/user-package](https://www.trouvail.ga/user-package)
- Pas de vérification formelle des candidats. TrouVail ne garantit pas l'exactitude des contenus, "même si nous travaillons à les vérifier". Bouton "Signaler un abus" — [CGU TrouVail](https://www.trouvail.ga/cms/terms-of-use)

**Jobartis Gabon (jobartis.ga)**
- Côté candidat : inscription gratuite, filtres région/secteur/spécialisation/contrat, alertes email, candidature en un clic, entretiens vidéo, tests de compétences — [jobartis.ga](https://www.jobartis.ga)
- Côté recruteur : publication d'offre annoncée comme gratuite, filtrage de CV avec pré-entretiens en option, externalisation complète du recrutement, tests de compétences, entretiens vidéo, ATS et tableau de bord — [jobartis.ga/empregador/inicio](https://www.jobartis.ga/empregador/inicio)
- Pas d'appli mobile ; le site indique fonctionner sur mobile, tablette et PC — [jobartis.ga](https://www.jobartis.ga)

**TAF Gabon (tafgabon.com)**
- Se décrit comme une "Plateforme d'emploi, de stages et d'appels d'offres au Gabon". Le menu propose Emplois, Stages et Appels d'offres (exemples cités : ANINF, SEEG, ministères) ; une rubrique "C'est votre premier job ?" cible les stages et premiers CDI. Appli web installable (PWA), FR/EN — [tafgabon.com](https://tafgabon.com) (HTML et bundle JS public [index-6mJkDQ6A.js](https://tafgabon.com/assets/index-6mJkDQ6A.js))
- Fonctions du Premium d'après le bundle : "Alertes Appels d'Offres Publics en direct", "Matching IA prioritaire auprès des recruteurs", "CV Builder Pro — modèles et export illimité", "Assistance IA TAF Gabon 24/7", statistiques de candidatures. La FAQ intégrée indique que "Le Premium (alertes avancées, matching IA) est à [prix] FCFA / mois" — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js)
- Badge "Compte vérifié TAF Gabon" sur les recruteurs. Avant validation d'une structure (entreprise, NIF, ville, contacts), l'interface admin mentionne des "Frais d'étude 25 000 FCFA". Côté candidat, un "Badge" payant est visible sur le profil. Signalement d'offres suspectes possible — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js)
- CV builder avec modèles (endpoint "/cv-templates"). Le téléchargement en PDF et Word est réservé au Premium ("Débloquez le téléchargement en PDF et Word") — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js)
- Aucune vérification des diplômes trouvée. Le badge et Taf Gabon Plus sont des options de mise en valeur payantes, distinctes d'une certification par l'école. TAF Gabon parle d'un "dossier" Plus validé ("Payé par le candidat après acceptation du dossier"), mais les critères de validation n'ont pas été trouvés — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js)

### Inferences
- PorteCV peut se différencier sur la vérification. Aucun acteur ne certifie le diplôme ou l'école. TAF Gabon vend des badges et vérifie les recruteurs, ce qui montre qu'il existe un besoin de confiance que le marché monétise déjà.
- La vidéo est rare. Seul Jobartis cite l'entretien vidéo, sur un site qui paraît inactif. Personne ne propose de vidéo de présentation intégrée au CV.

### Gaps
- Fiche Google Play d'AfricaTalents (téléchargements, note, avis) non lisible : non trouvé.
- Liste des fonctions par plan (features) TAF Gabon : vide dans la config publique, donc non trouvé au-delà du texte du bundle.

## Prix (candidat et recruteur), devise, moyens de paiement

### Takeaway
L'affirmation selon laquelle TAF Gabon a un "CV builder payant par abonnement mensuel Mobile Money" est globalement confirmée, avec deux nuances. Le compte candidat coûte 2 000 FCFA/mois (Airtel Money ; Moov Money affiché comme "momentanément indisponible"). Le CV builder est marqué gratuit ("cvFree": true), mais l'export PDF ou Word est réservé au Premium et la config prévoit aussi un "CV Premium" à 500 FCFA. L'affirmation selon laquelle TrouVail est "gratuit avec filtres province/salaire" n'est que partiellement vraie. La page d'accueil annonce "100 % gratuit", mais les CGU prévoient un "Pass emploi" payant, des boosts et des frais recruteurs. Le filtre salaire existe ; il n'y a pas de filtre province mais un filtre région. Emploi.ga et Jobartis ne publient aucun prix.

### Cited Findings
**TAF Gabon** (config publique [tafgabon.com/api/cms](https://tafgabon.com/api/cms), lue le 2026-12-06 ; libellés issus du [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js))
- Compte candidat ("Création de compte") : 2 000 FCFA / mois (candidateAccountPrice 2000, premiumDurationDays 30). Le texte affiche "Accédez à TAF Gabon pour [prix] FCFA / mois. Paiement Mobile Money, sans engagement". À l'expiration, les fonctions premium (CV PDF, modèles premium) sont bloquées.
- Contradiction dans les textes de TAF : la FAQ intégrée dit que "La création de compte et la consultation des offres sont gratuites", alors que le formulaire d'inscription affiche "Créer mon compte — [prix] FCFA / mois". Le flux d'inscription renvoie un "pendingPayment". Le paiement semble donc exigé à l'inscription, mais ce point n'a pas été testé.
- CV Premium (export PDF) : 500 FCFA (cvPdfPrice), avec cvFree: true.
- Taf Gabon Plus (candidat, mise en valeur du profil) : 3 000 FCFA pour 90 jours.
- Badge candidat : 5 000 FCFA, payable une fois Taf Gabon Plus actif.
- Compte recruteur : 5 000 FCFA (recruiterAccountPrice). La durée n'est pas précisée.
- Abonnement Recruteur Plus : 25 000 FCFA pour 365 jours. L'admin mentionne des frais d'étude de 25 000 FCFA pour vérifier la structure.
- Partenariat annuel : 50 000 FCFA par an, "sans engagement long terme forcé".
- Paiement : "Paiement sécurisé Airtel Money / Moov Money" via l'agrégateur SingPay ; bandeau "Moov Money momentanément indisponible — merci de payer avec Airtel Money" ; carte bancaire mentionnée. Les CGU intégrées prévoient un renouvellement automatique sauf résiliation et un remboursement possible dans les 14 jours.

**TrouVail**
- Page d'accueil : "100 % gratuit · Sans engagement". Un "Pass emploi" payant est aussi mentionné, sans prix affiché — [trouvail.ga](https://www.trouvail.ga)
- Les CGU (mises à jour le 23/07/2026) listent des fonctions payantes : "Pass emploi" candidat, boosts de profil, publication d'offres et accès CV pour les entreprises. Plans de 7 ou 30 jours, parfois avec quota. Pas de renouvellement automatique. Prix TTC en FCFA. Pas d'achat dans l'appli iOS. Montants : non trouvé — [CGU TrouVail](https://www.trouvail.ga/cms/terms-of-use)
- Paiement : Airtel Money, Moov Money, carte bancaire, via un prestataire tiers — [trouvail.ga/user-package](https://www.trouvail.ga/user-package) ; [CGU](https://www.trouvail.ga/cms/terms-of-use)

**Emploi.ga**
- Prix en FCFA (XAF) HT, modifiables à tout moment. La grille figure sur les pages commerciales, non accessibles sans compte. Montants des annonces et des packs CV : non trouvé — [CGV](https://www.emploi.ga/conditions-generales-vente-utilisation)
- Paiement : virement, carte bancaire, PayPal (cartes traitées par PayPal). Aucun Mobile Money mentionné. Services non remboursables une fois utilisés ; droit de rétractation de 8 jours francs si non utilisés. Les CGV datent du 01/01/2016, dernière mise à jour le 01/09/2020 (document ancien) — [CGV](https://www.emploi.ga/conditions-generales-vente-utilisation)
- Gratuité côté candidat : inscription et dépôt de CV présentés comme gratuits — [emploi.ga](https://www.emploi.ga)

**Jobartis**
- "Publiez une offre gratuite". Aucun prix affiché pour les services d'externalisation ou de tests. Moyens de paiement : non trouvé — [jobartis.ga/empregador/inicio](https://www.jobartis.ga/empregador/inicio)

### Inferences
- Les prix pratiqués au Gabon sont bas : 2 000 à 5 000 FCFA côté candidat, 5 000 à 50 000 FCFA côté recruteur ou partenaire chez TAF. Les tarifs PorteCV par annonce et par pack CV devront se situer dans cette fourchette ou démontrer une valeur supérieure, comme des CV certifiés.
- Emploi.ga n'accepte pas le Mobile Money dans ses CGV (2020) : PorteCV, payé via Airtel Money, a là un avantage sur les petits recruteurs. Ses moyens de paiement actuels n'ont toutefois pas été vérifiés au-delà des CGV.
- TAF Gabon fait déjà payer les candidats. Le positionnement "gratuit pour l'étudiant" de PorteCV s'y oppose directement.

### Gaps
- Grille tarifaire d'Emploi.ga (Packs annonces, Packs CV) : non trouvé (page derrière connexion).
- Prix du "Pass emploi" TrouVail et des offres recruteur : non trouvé.
- Prix Jobartis : non trouvé.

## Signaux de volume (offres, CV, recruteurs, trafic, réseaux sociaux)

### Takeaway
Emploi.ga domine nettement : n°1 du classement Semrush des sites de recrutement au Gabon, avec environ 19 200 visites en octobre 2026, soit 9 fois le n°2. Ses offres sont fraîches, mais leur nombre varie fortement selon la page (1 304 contre 94). Les chiffres de TrouVail (2 500+ offres) sont contredits par une recherche qui affiche 0 offre. Jobartis affiche 228 offres, toutes fermées et anciennes. Aucun volume n'a été trouvé pour TAF Gabon.

### Cited Findings
- Semrush, recrutement au Gabon, données d'octobre 2026 : 1. emploi.ga 19,16K visites ; 2. sotrasgab.com 2,04K ; 3. hellowork.com 1,64K ; 4. moncvparfait.fr 1,43K ; 5. cvdesignr.com 1,29K… trouvail.ga, jobartis.ga et tafgabon.com n'apparaissent pas dans le top 10 visible — [Semrush](https://www.semrush.com/trending-websites/ga/recruitment-and-staffing)
- Emploi.ga, page d'accueil : "Trouvez votre futur job parmi 1304 postes ouverts". Réseau AfricaTalents : 37 pays, 4 210 731 talents. Nombre de CV propres au Gabon : non trouvé — [emploi.ga](https://www.emploi.ga)
- Emploi.ga, page de recherche : 94 offres sur 4 pages, toutes celles listées publiées les 4 et 5 décembre 2026. Elles sont majoritairement à Libreville, plus quelques offres "International" en télétravail — [recherche-jobs-gabon](https://www.emploi.ga/recherche-jobs-gabon). L'écart avec les 1 304 "postes ouverts" n'est pas expliqué : il peut s'agir de postes et non d'annonces, ou d'offres internationales.
- TrouVail, page d'accueil : "2 500+ offres, 400+ entreprises, 15 000+ candidats, 9 provinces" — [trouvail.ga](https://www.trouvail.ga). La page de recherche affiche pourtant "0 offre trouvée" — [search-jobs](https://www.trouvail.ga/search-jobs). Le rendu côté client peut en partie l'expliquer, mais l'incohérence reste à signaler.
- Jobartis : 228 offres affichées, toutes marquées "Offre d'emploi fermée" et sans date ; certaines mentionnent des prises de poste en janvier ou avril 2020 — [jobartis.ga/emplois](https://www.jobartis.ga/emplois). Chiffres affichés : 354 185 entreprises, 23 secteurs, 290 spécialisations — [jobartis.ga](https://www.jobartis.ga). Environ 1 379 233 CV disponibles et "85 % nationaux" — [empregador](https://www.jobartis.ga/empregador/inicio). Ces chiffres semblent couvrir tout le réseau Jobartis et pas seulement le Gabon (inférence).
- TAF Gabon : volumes d'offres, de candidats et de recrutés non publiés dans la config publique (champs de statistiques vides) : non trouvé — [tafgabon.com/api/cms](https://tafgabon.com/api/cms)
- Réseaux sociaux : Emploi.ga renvoie vers une page Facebook (profile.php?id=61582903345199) et vers la page LinkedIn AfricaTalents — [emploi.ga](https://www.emploi.ga). Jobartis cite Facebook, YouTube, LinkedIn, Instagram et Telegram — [jobartis.ga](https://www.jobartis.ga). TrouVail n'affiche aucun lien social — [trouvail.ga](https://www.trouvail.ga). Dans le bundle TAF, le lien LinkedIn pointe vers "#linkedin" (placeholder) — [bundle](https://tafgabon.com/assets/index-6mJkDQ6A.js). Nombre d'abonnés : non trouvé pour les quatre.

### Inferences
- Le marché du job board en ligne au Gabon est petit, autour de 20 000 visites par mois pour le leader. Les CV builders français (moncvparfait.fr, cvdesignr.com, cv.fr) figurent dans le top 10, ce qui signale une demande d'outils de CV que PorteCV peut capter.

### Gaps
- Données Similarweb : non trouvé. Audiences Facebook et LinkedIn : non trouvé. Téléchargements Google Play : non trouvé.

## Segments cibles (étudiants/stagiaires vs expérimentés ; Libreville vs provinces ; secteurs)

### Takeaway
Emploi.ga sert un marché mixte, centré sur Libreville et sur des profils commerciaux, IT et services. TAF Gabon cible explicitement les jeunes (stages, premier job) et les appels d'offres. Jobartis était orienté grandes entreprises (Total, DHL), dont des programmes jeunes diplômés. TrouVail met en avant 9 provinces et la transparence des salaires.

### Cited Findings
- Emploi.ga : sur les 15 premières offres de décembre 2026, une majorité est à Libreville, avec un mélange de postes débutants (moins de 2 ans d'expérience) et expérimentés (2 à 10 ans et plus). Seulement 2 stages sur 15. Secteurs dominants : commercial, puis IT/BI, transport, conseil, hôtellerie, RH — [recherche-jobs-gabon](https://www.emploi.ga/recherche-jobs-gabon)
- TAF Gabon : filtres "Emplois / Stages", rubrique "C'est votre premier job ? Stages, premiers CDI et conseils pour démarrer votre carrière au Gabon", appels d'offres publics. Ville par défaut : Libreville — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js)
- TrouVail : "9 provinces", salaires affichés — [trouvail.ga](https://www.trouvail.ga)
- Jobartis : offres Total (Young Graduate, VIE), DHL et BTP à Mouila et Port-Gentil — [jobartis.ga/emplois](https://www.jobartis.ga/emplois)

### Inferences
- TAF Gabon est le concurrent le plus proche du cœur de cible de PorteCV (étudiants et premiers emplois), mais il fait payer l'étudiant.

### Gaps
- Répartition réelle des CV par niveau ou par ville : non trouvé pour les quatre.

## Forces et faiblesses visibles (plaintes, offres périmées, fausses offres, paywalls) ; vérification des candidats

### Takeaway
Emploi.ga : marque leader, offres fraîches, mais aucune vérification des candidats, CGV anciennes sans Mobile Money et prix opaques. TrouVail : promesse marketing non étayée (appli "Bientôt", 0 offre visible, langue arabe mal encodée). Jobartis : coquille vide (offres fermées de 2020, menus du Cameroun, chemins d'URL en portugais). TAF Gabon : produit riche mais paywall dès l'inscription, Moov Money en panne, textes contradictoires. Les fausses offres sont un problème structurel au Gabon.

### Cited Findings
- Aucun avis ni signalement d'arnaque visant emploi.ga n'a été trouvé. Un scanner automatisé le classe comme légitime (source de faible qualité) — [malwaretips](https://tools.malwaretips.com/url-scan/emploi.ga)
- De grandes entreprises gabonaises dénoncent régulièrement de fausses offres en leur nom, souvent sur les réseaux sociaux : Comilog, GSEZ, Sogara, Ceca-Gadis, GOC — [Gabonreview Comilog](https://www.gabonreview.com/offres-demploi-la-comilog-met-en-garde-contre-les-arnaques) ; [Gabonreview GSEZ](https://www.gabonreview.com/gabon-gsez-alerte-sur-larnaque-a-lemploi/) ; [Gabonreview GOC](https://www.gabonreview.com/faux-recrutements-la-goc-met-en-garde-contre-une-vaste-operation-darnaque-en-ligne/)
- TrouVail : menu de langue mal encodé ("Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©") et 0 offre visible — [search-jobs](https://www.trouvail.ga/search-jobs) ; appli "Bientôt" — [trouvail.ga](https://www.trouvail.ga)
- Jobartis : toutes les offres sont fermées, des références datent de 2020, et une offre est située à Genève — [jobartis.ga/emplois](https://www.jobartis.ga/emplois). La navigation comporte des régions du Cameroun (Adamaoua, Littoral…) et des chemins en portugais (/candidatos, /empregador, /ajuda) — code source de [jobartis.ga](https://www.jobartis.ga)
- TAF Gabon : "Moov Money momentanément indisponible" ; contradiction entre "création de compte gratuite" (FAQ) et "Créer mon compte — 2 000 FCFA / mois" — [bundle JS](https://tafgabon.com/assets/index-6mJkDQ6A.js), [api/cms](https://tafgabon.com/api/cms)
- Vérification des diplômes ou compétences des candidats : aucune chez Emploi.ga ([FAQ](https://www.emploi.ga/questions-frequemment-posees-faq)) ni chez TrouVail ([CGU](https://www.trouvail.ga/cms/terms-of-use)). Jobartis propose des tests de compétences, ce qui n'est pas une certification du diplôme ([jobartis.ga](https://www.jobartis.ga)). TAF Gabon vend des badges et des dossiers Plus sans critère de diplôme visible ([bundle](https://tafgabon.com/assets/index-6mJkDQ6A.js)).

### Inferences
- Avec la fraude à l'emploi, la certification par l'école et le QR code vérifiable répondent à une douleur réelle, côté recruteur (faux CV) comme côté candidat (fausses offres, si PorteCV vérifie aussi les recruteurs comme le fait TAF).

### Gaps
- Avis Google Play ou App Store des quatre : non trouvé. Plaintes d'utilisateurs sur Facebook : non trouvé (pas d'accès aux pages).

## Propriétaire, date de lancement, appartenance à un réseau régional

### Takeaway
Emploi.ga appartient à AfricaWork Holding (Maurice), réseau AfricaTalents, présent dans 37 pays. TrouVail est une entreprise individuelle de Libreville (RCCM 2024). TAF Gabon est développé par Bwitix.com, sans entité juridique trouvée. Jobartis semble être une déclinaison d'un réseau lusophone ou angolais, sans opérateur nommé.

### Cited Findings
- Emploi.ga : éditeur AFRICAWORK HOLDING, LTD, capital de 365 000 EUR, enregistrée à Maurice sous le n° C134636, siège à Ebene Cybercity. Hébergement OVH à Casablanca — [CGV](https://www.emploi.ga/conditions-generales-vente-utilisation). Réseau AfricaTalents, "N°1" revendiqué, avec Emploi.ci, Emploi.cm, Emploi.cg, emploi.ma, emploi.cd, etc. — [emploi.ga](https://www.emploi.ga). Date de lancement : non trouvé (les CGV remontent au 01/01/2016).
- TrouVail : entreprise individuelle, RCCM A-0123-B-2024, Libreville. CGU mises à jour le 23/07/2026. Date de lancement exacte : non trouvé ; le site se présente comme une "nouvelle" appli — [CGU](https://www.trouvail.ga/cms/terms-of-use) ; [trouvail.ga](https://www.trouvail.ga)
- TAF Gabon : "Développé par Bwitix.com" (pied de page). Organisation schema.org "TAF Gabon", pays GA. © 2026. Entité juridique et date de lancement : non trouvé — [tafgabon.com](https://tafgabon.com) ; [bundle](https://tafgabon.com/assets/index-6mJkDQ6A.js)
- Jobartis : opérateur non nommé, "© Jobartis 2026". Partenaires majoritairement des médias angolais, logo à alt-text angolais, liens vers des pages Cameroun — [jobartis.ga](https://www.jobartis.ga) ; [empregador](https://www.jobartis.ga/empregador/inicio)
- Hors périmètre mais pertinent : nouvel entrant **Alfred Jobs** (plateforme islandaise fondée en 2013), lancé au Gabon le 22/10/2026 sur alfred.ga et en appli mobile. Gratuit pour les candidats, payant pour les entreprises (prix non publiés), avec génération de CV et candidature en un clic — [Gabonreview, 15/10/2026](https://www.gabonreview.com/emploi-alfred-jobs-une-plateforme-internationale-de-recrutement-debarque-au-gabon/). Autres acteurs cités : Mbolojob (fondé par Alric Mintsa) — [WeAreTech](https://www.wearetech.africa/fr/fils/tech-stars/alric-mintsa-connecte-les-talents-gabonais-au-marche-de-l-emploi) ; Africarrières Gabon — [africarrieres.com](https://africarrieres.com/gabon/fr)

### Inferences
- Jobartis est probablement l'émanation de Jobartis Angola (chemins en portugais, partenaires angolais), mais aucune source ne le confirme explicitement.

### Gaps
- Fiche entreprise de Bwitix et date de mise en ligne de TAF Gabon : non trouvé. Date de lancement d'Emploi.ga : non trouvé.
- Limite de méthode : le sondage d'autres endpoints de l'API TAF (offres, statistiques) n'a pas été effectué. Seule la config CMS publique, chargée par le site lui-même, a été lue.
