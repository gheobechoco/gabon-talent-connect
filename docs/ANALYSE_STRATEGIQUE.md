# Analyse stratégique de PorteCV

Décembre 2026. Grille « associé sceptique » définie dans `CLAUDE.md` (section *Stratégie produit*).

Ce document s'appuie sur :
- le produit tel qu'il est dans le code ;
- les prix de `src/data/pricing.ts` ;
- l'analyse concurrentielle (`docs/ANALYSE_CONCURRENTIELLE.md`).

Aucune donnée d'usage réelle n'existe encore : chaque note ci-dessous est une **hypothèse à vérifier sur le terrain**, pas un constat.

## Ce que vend PorteCV aujourd'hui

**Étudiants : gratuit.**
- Page CV vivante : vidéo, langues à l'oral, preuves, QR code.
- Compétences certifiées par l'école.
- Jeu « Recruteur d'un jour ».

**Recruteurs : payant.**
- Annonce Basic gratuite.
- Annonce Premium à 50 000 FCFA.
- Annonces illimitées à 95 000 FCFA.
- Packs CVthèque :

| Pack | Prix | Prix par CV |
|---|---|---|
| 20 CV | 70 000 FCFA | 3 500 FCFA |
| 50 CV | 140 000 FCFA | 2 800 FCFA |
| 100 CV | 210 000 FCFA | 2 100 FCFA |

- Tous les prix sont HT. Paiement par Airtel Money et Moov Money.

**Écoles : forfait annuel sur devis.**

**Qui paie :** les recruteurs, et peut-être les écoles. Les étudiants, qui sont les utilisateurs principaux, ne paient pas.

## Les 5 critères

### 1. Douleur réelle

- **Recruteurs.** La fraude au diplôme et les CV invérifiables sont un vrai coût : temps d'entretien perdu, mauvais recrutement. Mais la douleur n'est forte que pour les postes qualifiés. Pour beaucoup de PME, le bouche-à-oreille et le réseau suffisent.
- **Étudiants.** La douleur est forte : pas d'expérience, CV tous identiques, peu de retours. Mais une douleur forte chez des gens qui ne paient pas ne fait pas un modèle économique.
- **Écoles.** L'insertion des diplômés est un argument de recrutement d'élèves. La douleur est réelle pour les écoles privées en concurrence ; elle l'est moins pour le public.

**Question non résolue :** un recruteur gabonais a-t-il déjà payé pour vérifier un diplôme ? Si oui, combien et à qui ?

### 2. Disposition à payer

- Le PNPE propose environ 131 000 CV **gratuitement**. Payer 3 500 FCFA par CV n'a de sens que si le CV PorteCV apporte quelque chose que le PNPE n'a pas : la **certification par l'école**. Sans écoles partenaires, ce différenciateur n'existe pas, et le pack CV ne vaut rien.
- TAF Gabon vend déjà un premium mensuel par mobile money : le paiement mobile par des recruteurs locaux est donc plausible. Ce n'est pas prouvé pour des montants de 70 000 à 210 000 FCFA.
- Les écoles privées paient pour leur marketing. Un forfait « taux d'insertion prouvé » peut se vendre, mais le cycle de décision (direction, conseil) est long.

### 3. Distribution

C'est le point faible.
- Le produit est un **marché à deux faces avec un tiers certificateur** : il faut des étudiants pour attirer les recruteurs, des recruteurs pour motiver les étudiants, et des écoles pour que la certification existe.
- Canal le plus réaliste : **les écoles**. Une école apporte d'un coup une promotion entière d'étudiants, la certification et une légitimité. Mais chaque école se signe à la main, en rendez-vous.
- WhatsApp (partage du PorteCV, alertes d'offres) peut produire une diffusion virale chez les étudiants. Cela ne fait pas venir de recruteurs payants.
- Aucun canal d'acquisition des recruteurs n'est en place à ce jour.

### 4. Concurrence

- **TAF Gabon** est le plus proche : mobile money, badge vérifié et matching. Sa faiblesse : le badge s'achète au lieu d'être contrôlé, et aucune école ne certifie.
- **Emploi.ga** et le **PNPE** ont le volume. PorteCV ne gagnera pas sur le nombre d'offres ni sur le nombre de CV.
- **Avantage défendable :** la certification par l'école. Elle est lente à copier, car elle exige des partenariats signés. C'est le seul.

### 5. MVP strict

Le produit construit dépasse déjà largement un MVP : pipeline de candidatures, baromètre, alertes, vérification RCCM et NIF, jeu, deux langues.

Pour valider l'hypothèse centrale, il suffirait de :
1. un PorteCV public avec des compétences certifiées par **une** école ;
2. une page recruteur où l'on vérifie un diplôme ou une compétence ;
3. un paiement mobile money.

Tout le reste est secondaire **tant que personne n'a payé**.

## Score

| Critère | Note | Raison |
|---|---|---|
| Problème | **18 / 30** | Douleur réelle mais diffuse chez les payeurs (recruteurs) ; forte chez les non-payeurs (étudiants). |
| Distribution | **13 / 35** | Marché à trois faces, aucun canal recruteur, écoles signées une par une. |
| Monétisation | **10 / 20** | Paiement mobile local crédible ; prix non testés ; concurrent gratuit (PNPE) sur le volume. |
| Faisabilité | **13 / 15** | Produit déjà construit. Reste à appliquer les migrations, et le travail manuel de certification côté écoles. |
| **Total** | **54 / 100** | |

Barème : GO ≥ 70, PIVOT de 45 à 69, KILL < 45.

## Verdict : PIVOT (ciblé, pas un changement de produit)

Le produit est bon, mais l'offre payante est mal ciblée.

- **Ne plus vendre « un accès à des CV ».** Le PNPE les donne gratuitement.
- **Vendre « des profils dont le diplôme et les compétences sont certifiés par l'école ».**
  - Commencer par 1 ou 2 écoles privées de Libreville.
  - Commencer par les secteurs où l'erreur de recrutement coûte cher : finance, pétrole et parapétrolier à Port-Gentil, informatique.
- **Côté écoles :** vendre un rapport d'insertion (combien de profils consultés, contactés, recrutés). C'est le seul payeur qui achète *aussi* la distribution étudiante.
- **Geler** les nouvelles fonctions (jeu, baromètre, etc.) tant que le test terrain ci-dessous n'a pas donné de signal.

## Test terrain de 7 jours

Objectif : savoir si quelqu'un paie, pas si quelqu'un « aime l'idée ».

| Jour | Action | Signal attendu |
|---|---|---|
| 1 | Lister 15 écoles privées (Libreville et Port-Gentil) et 30 recruteurs : RH de PME, cabinets, banques, parapétrolier. | Liste avec un nom et un numéro WhatsApp pour chaque contact. |
| 2-3 | Rencontrer ou appeler 8 écoles. Proposer : « Vos diplômés certifiés sur PorteCV, gratuit pour la première promotion, rapport d'insertion payant ensuite. » | **≥ 2 écoles** acceptent d'envoyer leur liste de diplômés. |
| 3-4 | Appeler 20 recruteurs. Demander : « Combien vous coûte un mauvais recrutement ? Avez-vous déjà vérifié un diplôme ? Comment ? » | **≥ 5 recruteurs** citent un cas réel de faux diplôme ou de mauvais recrutement. |
| 5 | Aux recruteurs intéressés, proposer le pack 20 CV à 70 000 FCFA, payé par mobile money, **avant** livraison. | **≥ 2 paiements** ou engagements écrits. |
| 6 | Mettre en ligne les PorteCV d'une promotion pilote (même 15 étudiants). Partager par WhatsApp. | Taux de profils publiés, partages, vues. |
| 7 | Bilan. | Voir les règles de décision ci-dessous. |

**Règles de décision :**
- 0 paiement et 0 école : **KILL** de l'offre recruteur ; garder éventuellement l'outil comme service aux écoles.
- Écoles oui, recruteurs non : **pivot B2B école**. Les écoles paient pour l'insertion et la certification, et les recruteurs accèdent gratuitement.
- Paiements recruteurs ≥ 2 : **GO** sur ce créneau ; ajuster les prix avec les retours.

## Risques à vérifier

- **Nom du moyen de paiement.** Le site affiche « Moov Money (Mobicash) ». Vérifier auprès d'utilisateurs le nom qu'ils reconnaissent : un nom ancien ou mal compris fait chuter la conversion au paiement.
- **Données personnelles.** Vidéos, langues à l'oral et diplômes sont des données sensibles. Il faut un consentement clair, la suppression à la demande, et une base légale pour le partage des écoles vers PorteCV.
- **Faux « matching ».** Ne jamais vendre un matching ou un score que le produit ne calcule pas réellement (règle du `CLAUDE.md`).
- **Sécurité.** Le fichier `.env` est suivi par git : retirer les clés du dépôt et les régénérer.
