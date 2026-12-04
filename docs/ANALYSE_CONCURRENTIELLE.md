# Analyse concurrentielle : emploi des jeunes au Gabon

Analyse faite en décembre 2026, à partir des sites publics. Les chiffres sont ceux affichés par chaque plateforme à cette date.

## 1. Panorama

| Plateforme | Positionnement | Points forts | Faiblesses observées |
|---|---|---|---|
| **Emploi.ga** | Job board généraliste | Environ 1 100 offres, CVthèque, packs recruteurs | Prix non affichés, CV statiques, pas de suivi de candidature |
| **PNPE** (public) | Agence nationale pour l'emploi | Environ 131 000 CV et 4 800 offres, gratuit, légitimité de l'État | Expérience datée, pas de vérification des compétences, peu de retours aux candidats |
| **Jobartis** | Régional (Afrique centrale) | Tests de compétences, entretiens vidéo | Peu centré sur le Gabon, pas de lien avec les écoles |
| **GetJob / Mbolojob** | Job board local | Statut de candidature visible | Offres peu nombreuses, pas de salaire |
| **MyEduGabon** | Orientation et études | Audience étudiante | Emploi secondaire, une seule entreprise vérifiée |
| **PassEmploi241** | Annonces | Simplicité | Offres anciennes, aucune vérification |
| **TAF Gabon** | **Concurrent le plus proche** | Premium mensuel en FCFA payé par Airtel ou Moov Money, badge vérifié (payant), matching « IA », statut de candidature, champ salaire (facultatif), WhatsApp | Le badge s'achète au lieu d'être contrôlé, pas de certification par les écoles, salaire facultatif |
| **GSourcers** | Sourcing international | Outils recruteurs | 0 offre au Gabon au moment de l'analyse |
| **iAgora** | Stages internationaux | Audience internationale | Offres non datées, pas de focus Gabon |
| **GabonOpportunités** | Blog / relais d'offres | Canal d'alertes WhatsApp | Aucun article depuis le 30/01/2026 |

## 2. Ce qui manque partout

1. **Aucune plateforme ne relie les écoles aux recruteurs.** Personne ne certifie les diplômes ni les compétences à la source. C'est l'angle unique de PorteCV.
2. **Les salaires sont presque toujours cachés.** Seul TAF a un champ salaire, et il est facultatif.
3. **Personne ne vérifie réellement les entreprises** (RCCM / NIF). Les fausses offres et les arnaques au « frais de dossier » restent un frein majeur.
4. **Le « silence radio »** : le candidat ne sait jamais si son CV a été lu.
5. **Les CV sont statiques** : un PDF ou un formulaire, sans preuves, sans vidéo, sans lien partageable.
6. **Beaucoup d'offres sont périmées** et restent en ligne sans date de fin.
7. **WhatsApp**, canal n° 1 au Gabon, n'est utilisé que pour relayer des liens.
8. **Aucune donnée de marché publique** : salaires, secteurs qui recrutent, compétences demandées.
9. **Les métiers techniques et le secteur informel** sont absents des job boards.
10. **Aucun accompagnement** : pas de mentorat ni de préparation aux entretiens.

## 3. Idées retenues pour PorteCV, par priorité

| # | Idée | Pourquoi elle colle à PorteCV | État |
|---|---|---|---|
| 1 | **Pont école–entreprise** : certification par l'école, conventions de stage, statistiques d'insertion | C'est notre différence. Les écoles ont besoin de chiffres d'insertion, et les recruteurs d'une garantie. | Certification ✅. Conventions et statistiques : à faire (phase 2). |
| 2 | **Suivi des candidatures** avec notifications | Met fin au silence radio, raison n° 1 de frustration | ✅ Étapes, historique, message du recruteur, e-mail, confirmation d'entretien, retrait |
| 3 | **Matching par compétences, top 10 profils** | Valorise les PorteCV certifiés et fait gagner du temps au recruteur | ✅ Onglet « Meilleurs profils » (score expliqué, sans boîte noire « IA ») |
| 4 | **Badge « Entreprise vérifiée » (RCCM / NIF)** | Confiance des candidats ; contrairement à TAF, il est **contrôlé**, pas vendu | ✅ Demande, justificatif privé, validation par l'admin, badge sur les offres |
| 5 | **WhatsApp : alertes et partage léger** | Peu de données consommées, canal déjà utilisé par tous | ✅ Partage d'offre et de PorteCV ; alertes par e-mail et WhatsApp (fonction `job-alerts`, modèle Meta à faire valider) |
| 6 | **Salaire obligatoire** (fourchette + période) et avantages | Transparence, plus de candidatures qualifiées | ✅ Imposé en base et dans le formulaire |
| 7 | **Offres vivantes** : expiration automatique, activité du recruteur | Fini les offres fantômes | ✅ Expiration à 60 jours, « Recruteur actif il y a… », nombre de candidats |
| 8 | **Baromètre de l'emploi** | Contenu unique, référencement, crédibilité auprès des médias et des écoles | ✅ Page `/barometre` |
| 9 | **Micro-certifications et tests de compétences** | Prolonge la certification école vers les compétences | Phase 2 (partir des `skill_proofs` existantes) |
| 10 | **Simulation d'entretien et mentorat** | Valeur pour l'étudiant, offre premium possible | Phase 2 : simulation par questions vidéo (la transcription existe déjà) |
| 11 | **Métiers techniques et informel** | Marché énorme mais différent (moins d'écrit, plus de vocal) | Phase 3 : secteur « Métiers techniques / Artisanat » ajouté ; profil vocal à étudier |

**Écartées pour l'instant :**
- **Entretiens vidéo en direct** : coût en données mobiles et peu de demande prouvée.
- **Badge vérifié payant** : il contredirait notre promesse de confiance.

## 4. Positionnement face à TAF Gabon

> **TAF** : « trouvez un job ». **PorteCV** : « prouvez ce que vous savez, l'école le certifie ».

À mettre en avant partout :
1. diplômes et compétences **certifiés par l'école** ;
2. entreprises **vérifiées gratuitement** (RCCM / NIF contrôlés) ;
3. **salaire toujours affiché** ;
4. **suivi de candidature** étape par étape ;
5. paiement par **Airtel Money et Moov Money**.

**À confirmer :** le nom commercial du paiement Moov (« Mobicash » ou « Moov Money »). Il doit être identique dans toute l'interface.
