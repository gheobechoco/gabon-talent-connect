# Favoris, packs de profils et paiement PVit

Analyse marketing et vente, et ce qui a été construit. Date : 6 décembre 2026.
Méthode : parcours d'achat du recruteur (skill ui-psychology, modèle PACE : douleur, anxiété, confiance, énergie), avec les règles de CLAUDE.md (pas de fausse urgence, pas de chiffre inventé).

## 1. Ce qui existait

- Le cœur « favori » de la CVthèque enregistrait les profils dans le navigateur, **au même endroit que les offres sauvegardées par les étudiants**.
- La page `/recruiter/favoris` n'affichait que des offres : **les profils mis en favoris par un recruteur n'apparaissaient nulle part**.
- Le menu « Ajouter aux favoris » d'un PorteCV public ne faisait rien.
- L'achat d'un pack était proposé à un seul moment : quand le recruteur clique sur un profil verrouillé. Il atterrissait alors en haut de la page Tarifs, pas sur les packs.

## 2. Le bon moment pour proposer un pack

Le favori est le meilleur signal d'achat du site : le recruteur a déjà fait son tri.

| Moment | Ce que pense le recruteur | Ce qu'on fait |
|---|---|---|
| 1er favori | « Je regarde. » Engagement faible. | Rien. Mettre en favori est gratuit, on le dit. |
| La sélection dépasse ses crédits | « J'ai mes candidats, je veux les contacter. » | Bandeau dans la CVthèque et en haut de la page Favoris : « N favoris certifiés à ouvrir », l'offre calculée et un bouton « Débloquer mes favoris ». |
| Clic sur un profil verrouillé | « Je veux celui-là. » | Lien direct vers les packs (`/tarifs?pour=recruteurs#packs`). |
| Paiement | « Est-ce que je risque de perdre mon argent ? » | Prix TTC connu à l'avance, remboursement sous 14 jours si non utilisé, paiement sur la page PVit. |

Pas de fenêtre surgissante, pas de compte à rebours, pas de « X recruteurs regardent ce profil » : ce serait faux, et une seule découverte suffit à perdre un client.

## 3. Calcul de l'offre quand le nombre ne tombe pas juste

Code : `src/lib/packOffer.ts`.

1. On ne compte que les favoris **certifiés et pas encore ouverts**. Un profil non certifié ou déjà ouvert ne coûte rien.
2. On retire les crédits déjà disponibles.
3. On propose la combinaison **la moins chère** qui couvre le besoin. À prix égal, celle qui donne **le plus de profils**.
4. Les crédits en trop ne sont pas perdus (pas d'expiration) : on les affiche, et on ne vend pas de profil à l'unité.

Résultats avec les prix actuels (pack de 5 = 20 000, pack de 20 = 60 000 FCFA HT) :

| Profils à ouvrir | Offre proposée | Prix HT | Crédits restants | Comparaison affichée |
|---|---|---|---|---|
| 1 à 5 | 1 pack de 5 | 20 000 | 4 à 0 | aucune |
| 7 | 2 packs de 5 | 40 000 | 3 | aucune |
| 11 à 15 | 1 pack de 20 | 60 000 | 9 à 5 | « Même prix que 3 packs de 5, avec 5 profils de plus » |
| 16 | 1 pack de 20 | 60 000 | 4 | « 20 000 FCFA de moins qu'en packs de 5 » |
| 23 | 1 pack de 20 + 1 pack de 5 | 80 000 | 2 | « 20 000 FCFA de moins qu'en packs de 5 » |
| 40 | 2 packs de 20 | 120 000 | 0 | « 40 000 FCFA de moins qu'en packs de 5 » |

Pourquoi pas de profil à l'unité : ça ajoute un choix (loi de Hick), ça casse l'ancrage des packs, et l'ancienne vente à l'unité a déjà été retirée. Les crédits sans expiration répondent à la crainte de « payer pour rien ».

Le prix réellement facturé reste celui du catalogue serveur (`price_catalog`) : l'offre ne fait que remplir le panier.

## 4. Bouton « Payer » avec PVit

Documentation lue : https://docs.mypvit.pro (lien de paiement, clé secrète, statut, webhook).

Parcours :
1. Page `/paiement/:id` : bouton **« Payer 59 000 FCFA »** (montant TTC exact), logos Airtel Money et Moov Money.
2. La fonction serveur `pvit` demande un lien à PVit et le client est envoyé sur la page de paiement PVit. Il valide sur son téléphone.
3. PVit renvoie le client sur `/paiement/retour`. La page vérifie le paiement toutes les 5 secondes pendant une minute au plus.
4. En parallèle, PVit notifie la fonction `pvit` (callback). Cette notification n'est pas signée : **on ré-interroge PVit** (référence, montant) avant de valider la commande.
5. Le transfert manuel au 077 65 76 35 reste disponible, replié sous « Autre option ».

Frais PVit : par défaut `owner_charge = MERCHANT`, donc le client paie exactement le prix affiché. Des frais ajoutés au dernier moment sont la première cause d'abandon de panier. Variable `PVIT_OWNER_CHARGE` pour changer.

### À faire dans l'espace marchand PVit, puis dans Supabase et Vercel

1. Créer le compte d'opération et noter son code `ACC_…`.
2. Dans le menu APIs : définir le mot de passe de rotation de la clé, et noter les codes URL des APIs « lien », « statut » et « clé secrète ».
3. Enregistrer trois URL et noter leurs codes :
   - callback : `https://jcqcfclbrqcgsspphiov.supabase.co/functions/v1/pvit?callback=pvit`
   - succès : `https://gabon-talent-connect.vercel.app/paiement/retour`
   - échec : `https://gabon-talent-connect.vercel.app/paiement/retour?echec=1`
4. `supabase secrets set` : `PVIT_ACCOUNT_CODE`, `PVIT_LINK_URL_CODE`, `PVIT_STATUS_URL_CODE`, `PVIT_SECRET_URL_CODE`, `PVIT_SECRET_PASSWORD`, `PVIT_CALLBACK_URL_CODE`, `PVIT_SUCCESS_URL_CODE`, `PVIT_FAILED_URL_CODE` (et `PVIT_OWNER_CHARGE` si besoin).
5. `supabase functions deploy pvit`.
6. Tester en sandbox PVit, puis mettre `VITE_PVIT_ENABLED=true` dans les variables Vercel et redéployer.

Tant que `VITE_PVIT_ENABLED` n'est pas activé, le site fonctionne comme avant (transfert vérifié par l'équipe).

## 5. Ce qui reste incertain

- La documentation PVit nomme le champ des frais opérateur de deux façons (`owner_charge_operator` dans la liste des champs, `operator_owner_charge` dans l'exemple). Il n'est envoyé que si `PVIT_OPERATOR_OWNER_CHARGE` est défini : à vérifier en sandbox.
- PVit ne dit pas s'il ajoute l'identifiant de transaction à l'URL de retour. La page de retour reprend donc la dernière commande partie chez PVit depuis ce navigateur.
- La CVthèque affiche aujourd'hui des profils d'exemple, non certifiés : l'offre « Débloquer mes favoris » n'apparaîtra qu'avec de vrais profils certifiés.
- Aucune de ces fonctions n'a été testée avec un vrai paiement : il faut les identifiants sandbox PVit.
