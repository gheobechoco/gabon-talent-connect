# PorteCV est-il vendable ?

Décembre 2026. Ce document complète `ANALYSE_STRATEGIQUE.md` (marché, verdict 54/100) et `ANALYSE_CONCURRENTIELLE.md`. Il ne reprend pas le marché. Il répond à une autre question : **un recruteur ou une école qui arrive aujourd'hui sur le site peut-il comprendre l'offre, lui faire confiance, trouver la réponse à ses questions et payer ?**

Méthode : jobs à accomplir et questions par public (Jobs-to-be-Done), objections d'achat, relecture du code et des pages. Aucune donnée d'usage réelle n'existe encore : les priorités ci-dessous sont des jugements à confirmer sur le terrain.

## Verdict

**Pas encore vendable, mais proche.** Le produit fonctionne. Ce qui bloque la vente, ce sont la confiance et quelques réponses manquantes, pas des fonctions :

1. Le paiement ne peut pas encore encaisser d'argent réel (aucun contrat opérateur, ni mode manuel).
2. Plusieurs informations sont fausses ou inventées : identité légale, téléphone de contact, chiffres d'audience. Un acheteur qui vérifie en trouve une et ne paie pas.
3. Il manque des réponses que tout acheteur pose avant de payer : durée d'une annonce, prix pour les écoles, conditions de vente, remboursement.

Ces trois points se règlent en une à deux semaines. Ensuite, le site peut servir de support au test terrain de 7 jours décrit dans `ANALYSE_STRATEGIQUE.md`.

## 1. Ce qui empêche d'encaisser

| Blocage | Constat | Ce qu'il faut |
|---|---|---|
| **Paiement** | La fonction `mobile-money` attend une API marchand Airtel et un adaptateur Moov « générique » (`supabase/functions/mobile-money/index.ts`). Sans contrat ni clés, aucun paiement ne passe. Le mode `MOBILE_MONEY_SANDBOX` accepte tout paiement après 10 s : il ne doit jamais être activé en production. | Choisir entre un **transfert manuel** vers le 077 65 76 35 (le client envoie, saisit l'identifiant de transaction reçu par SMS, vous validez dans un écran admin) et le **contrat marchand** (automatique, mais des semaines de démarches). Recommandation : manuel pour le test terrain, API ensuite. |
| **Moov Money** | Le 077 65 76 35 est un numéro Airtel. Un client Moov ne peut pas toujours y envoyer. | Masquer Moov tant qu'il n'y a pas de numéro Moov, ou en ajouter un. |
| **Migrations** | Crédits CVthèque, commandes avec TVA, factures, équipes et notifications dépendent de migrations non appliquées. | Appliquer les 5 migrations (ordre dans `ARCHITECTURE_BACKEND.md`). |
| **Conditions générales de vente** | Il existe des CGU, une politique de confidentialité et des mentions légales, mais pas de CGV. Pour vendre à des entreprises, il faut dire ce qui est vendu, combien de temps, comment on rembourse. | Une page `/cgv` courte, liée depuis le panier et la facture. |

## 2. Ce qui détruit la confiance (à corriger avant toute vente)

Un recruteur gabonais vérifie souvent le RCCM ou appelle le numéro affiché. Chacun de ces points suffit à faire échouer une vente.

| Où | Problème |
|---|---|
| `src/pages/MentionsLegales.tsx` | **Identité légale fictive** : NIF `123456789`, RCCM `RC PGN 2026 B 00123`, SARL au capital de 10 000 000 FCFA. Si la société n'existe pas encore, il faut le dire (éditeur personne physique, ou « en cours d'immatriculation »), pas inventer un numéro. Ces données figurent aussi sur les factures. |
| `src/pages/Contact.tsx` | Téléphone **+241 01 23 45 67**, différent du 077 65 76 35 du pied de page. |
| `src/pages/EcolesPartenaires.tsx` | « 18 550+ étudiants », « 7 820+ certifiés » : chiffres inventés. |
| `src/components/SearchBar.tsx`, `src/pages/ContactCommercial.tsx` | « 2 500+ profils » : non prouvé. |
| `src/components/layout/Footer.tsx` | « La première plateforme gabonaise de CV académiques certifiés » : non prouvé. |
| `src/data/pricing.ts`, Annonce Premium | « Deux fois plus de candidatures » : aucune donnée. « Multidiffusion de l'annonce » : la fonction n'existe pas dans le code. Promettre ce qu'on ne livre pas mène au remboursement et au mauvais bouche-à-oreille. |
| `src/data/mockJobs.ts` | Fausses offres au nom de vraies entreprises (Afrijet…), affichées quand une offre est introuvable. Risque juridique. |
| `src/data/demoProfiles.ts` | Profils de démo marqués « Certifié » dans la CVthèque et le Top 25, sans mention « Exemple ». Un recruteur qui paie un pack de CV doit savoir ce qui est réel. |
| Écoles « partenaires » | Les logos de 10 écoles sont affichés comme partenaires. S'il n'y a pas d'accord signé avec chacune, c'est le point le plus risqué (usage de marque) et le plus facile à vérifier pour un acheteur. |

**Règle à suivre** : tant qu'il n'y a pas de vraie donnée, afficher moins mais vrai. « Lancement en 2026, premières écoles en cours » vend mieux qu'un chiffre qu'on découvre faux.

## 3. Les questions des utilisateurs, et où le site y répond

Légende : ✅ réponse claire sur le site · ⚠️ réponse partielle, cachée ou floue · ❌ pas de réponse.

### Recruteur (le payeur principal)

Son job : *recruter vite un jeune diplômé qui sait vraiment faire ce que dit son CV, sans perdre de temps en entretiens inutiles.*

| Question avant d'acheter | État | Où ça devrait être |
|---|---|---|
| Combien ça coûte ? | ✅ | `/tarifs` |
| Les prix sont-ils HT ou TTC ? | ✅ | `/tarifs` (FAQ), TVA 18 % au panier |
| Est-ce un abonnement ? | ✅ | `/tarifs` (FAQ) |
| **Combien de temps mon annonce reste-t-elle en ligne ?** (Basic, Premium) | ❌ | Carte de prix + CGV |
| **« Annonces illimitées » : pour quelle durée ?** (mois ? an ?) | ❌ | Carte de prix |
| **Un pack de CV expire-t-il ?** Que compte « 1 CV » ? Un profil déjà ouvert est-il recompté ? | ⚠️ (le code ne recompte pas et n'expire pas, mais ce n'est écrit nulle part) | Carte de prix + aide |
| **Combien de profils y a-t-il dans mon domaine avant de payer ?** | ❌ | CVthèque : nombre réel par filière, sans le chiffre inventé |
| Qu'est-ce qu'un profil « certifié » ? Qui certifie, comment ? | ⚠️ | Page dédiée courte, liée depuis chaque badge |
| Puis-je voir un exemple de profil complet ? | ✅ | Exemples Medium et Premium |
| Comment payer ? Faut-il une carte ? | ✅ | `/tarifs`, aide |
| **Puis-je avoir une facture au nom de mon entreprise, avec mon NIF ?** | ⚠️ | Facturation : vérifier que le NIF client figure sur la facture |
| **Puis-je être remboursé si aucun candidat ne convient ?** | ⚠️ (« écrivez-nous ») | CGV : règle simple et chiffrée |
| Comment mon entreprise est-elle vérifiée (RCCM, NIF, 48 h) ? | ✅ | Espace recruteur |
| Puis-je parler à quelqu'un avant d'acheter ? | ⚠️ (formulaire, téléphone faux) | WhatsApp visible sur `/tarifs` et `/espace-recruteur` |

### École (payeur secondaire, mais canal de distribution n° 1)

Son job : *prouver aux familles et aux futurs étudiants que ses diplômés trouvent du travail, sans travail administratif en plus.*

| Question | État | Où |
|---|---|---|
| **Combien ça coûte ?** | ❌ (« sur devis ») | `/tarifs` : un prix de départ ou une offre pilote gratuite |
| Qu'est-ce que l'école gagne concrètement ? | ⚠️ | `/devenir-partenaire` : le rapport d'insertion, montré en exemple |
| Combien de temps cela demande à notre équipe ? | ❌ | Une phrase chiffrée (« 1 h pour l'import, 2 min par validation ») |
| Comment importer nos étudiants ? Quel format ? | ✅ | Aide + écran d'import (colonnes listées) |
| Qui voit les données de nos étudiants ? Base légale ? | ⚠️ | Politique de confidentialité : section « écoles » |
| Peut-on arrêter ? Que deviennent les données ? | ❌ | CGV / contrat école |
| Peut-on voir un rapport type ? | ❌ | Exemple de rapport (PDF ou page) |

### Étudiant (gratuit, mais sans lui il n'y a rien à vendre)

Son job : *être pris au sérieux par un recruteur alors qu'il n'a pas encore d'expérience.*

| Question | État | Où |
|---|---|---|
| C'est gratuit ? Vraiment ? | ✅ | Partout |
| Combien de temps pour créer mon PorteCV ? | ✅ | « 6 étapes » |
| Mon école n'est pas partenaire, je peux quand même ? | ❌ | FAQ étudiant |
| Qui voit mon profil ? Puis-je le cacher ? | ⚠️ | FAQ + réglage visible dans l'assistant |
| Je n'ai pas de caméra / pas de bonne connexion, la vidéo est-elle obligatoire ? | ❌ | FAQ + étape vidéo |
| Comment savoir si un recruteur a regardé mon profil ? | ✅ | Notifications (après migration) |
| Puis-je supprimer mon compte et mes données ? | ✅ | Aide + paramètres |

### Ce qui manque pour « répondre à toutes les questions »

- **Un canal de réponse rapide.** Au Gabon, l'acheteur pose sa question sur WhatsApp, pas dans un formulaire. Un bouton WhatsApp (avec message prérempli selon la page : tarifs, école, recruteur) répond à tout ce que la FAQ ne couvre pas. C'est le levier le plus rentable de cette liste.
- **Une FAQ par public, au bon endroit**, plutôt qu'une page FAQ générale : les questions recruteur sur `/tarifs` et `/espace-recruteur`, les questions école sur `/devenir-partenaire`, les questions étudiant dans l'assistant.
- **Un assistant conversationnel (chatbot) n'est pas nécessaire maintenant.** Tant qu'il n'y a pas plus de 20 questions par semaine, WhatsApp et une FAQ complète suffisent. Un chatbot qui invente des réponses sur des prix ou des délais serait pire que pas de réponse.

## 4. L'offre et les prix

| Constat | Recommandation |
|---|---|
| Le pack « 20 CV à 70 000 FCFA » vend un accès à des CV. Le PNPE en donne 131 000 gratuitement. | Vendre la **vérification** : « 20 profils dont l'école a certifié les compétences ». Le prix est le même, l'argument change. |
| L'offre école est « sur devis ». Une école qui ne voit pas de prix ne demande pas de devis. | Afficher un **pilote gratuit** pour la première promotion, puis un prix de départ (à fixer avec les 2 premières écoles). |
| Rien n'invite à essayer avant de payer, côté recruteur. | **1 annonce Basic gratuite** existe déjà : la mettre en avant comme porte d'entrée, et offrir **3 profils consultables** à l'inscription pour montrer la qualité. |
| Les promesses Premium ne sont pas toutes livrées. | Ne garder que ce qui existe : remontée en tête, envoi aux candidats en alerte, filtres. |
| Aucune durée n'est donnée. | Basic 30 jours, Premium 30 jours avec remontée, Illimité : 12 mois (à confirmer). Les écrire sur les cartes. |

## 5. Plan priorisé

**P0 : avant de demander de l'argent à quelqu'un (1 à 2 semaines)**

1. Appliquer les 5 migrations Supabase.
2. Décider du mode de paiement. Si manuel : instructions de transfert vers le 077 65 76 35, saisie de l'identifiant de transaction, écran admin de validation.
3. Corriger l'identité légale (mentions légales et factures) avec les vraies informations, et le téléphone de la page Contact.
4. Retirer tous les chiffres inventés et les promesses non livrées (liste de la section 2). Marquer les profils de démo « Exemple ».
5. Vérifier l'accord de chaque école dont le logo est affiché ; retirer les autres.
6. Écrire les CGV : durées, crédits sans expiration, remboursement chiffré.

**P1 : pour répondre aux questions (1 semaine)**

7. Bouton WhatsApp avec message prérempli sur `/tarifs`, `/espace-recruteur`, `/devenir-partenaire` et dans l'aide.
8. Compléter les FAQ par public avec les questions marquées ❌ et ⚠️ ci-dessus.
9. Afficher les durées sur les cartes de prix et une offre pilote école.
10. Page « Comment fonctionne la certification » liée depuis chaque badge.

**P2 : pour mieux convertir, une fois les premiers paiements reçus**

11. Nombre réel de profils par filière dans la CVthèque (sans compter les démos).
12. Exemple de rapport d'insertion pour les écoles.
13. Contrat marchand Airtel puis Moov, pour le paiement automatique.
14. Suivi de conversion (visite → inscription → panier → paiement), sans outil intrusif.

**À ne pas faire maintenant** : nouvelles fonctions (jeu, baromètre, chatbot, matching avancé). Le verdict stratégique reste valable : tant que personne n'a payé, chaque nouvelle fonction retarde la preuve.

## 6. Comment savoir si c'est devenu vendable

Ces signaux sont repris du test de 7 jours (`ANALYSE_STRATEGIQUE.md`), avec un seuil de « prêt à vendre » ajouté :

| Hypothèse | Test | Signal attendu |
|---|---|---|
| Un recruteur comprend l'offre seul | Montrer `/tarifs` à 5 recruteurs, sans rien expliquer | 4 sur 5 savent dire ce qu'ils achètent et pour combien de temps |
| La confiance suffit pour payer | Proposer le pack 20 CV, paiement avant livraison | **≥ 2 paiements** sur 20 recruteurs contactés |
| Les questions sont couvertes | Compter les questions reçues sur WhatsApp pendant 2 semaines | Plus de 70 % ont déjà leur réponse sur le site ; les autres alimentent la FAQ |
| Une école signe sans prix affiché | Proposer le pilote gratuit à 8 écoles | **≥ 2 écoles** envoient leur liste de diplômés |

Si ces quatre signaux sont verts, le SaaS est vendable dans sa forme actuelle. Si seuls les signaux école sont verts, suivre la règle de décision de `ANALYSE_STRATEGIQUE.md` : pivot vers une offre payée par les écoles.
