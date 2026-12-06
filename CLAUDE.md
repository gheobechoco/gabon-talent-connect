# PorteCV — consignes pour Claude

PorteCV est le CV académique certifié par les écoles, pour les jeunes diplômés du Gabon.
Trois publics : **étudiants**, **recruteurs** et **écoles**. Paiements locaux uniquement : **Airtel Money** et **Moov Money** (ex-Mobicash).

## Stack

- Vite, React 18, TypeScript, Tailwind et shadcn/ui (`src/components/ui`).
- Supabase : Postgres, Auth, Storage et Edge Functions dans `supabase/functions`.
- Hébergement Vercel.
- Accès base non typé : `db` (`src/lib/db.ts`). `isMissingSchema(error)` gère une base pas encore migrée.
- Schéma complet : `docs/ARCHITECTURE_BACKEND.md`.
- Ordre des migrations : voir ce document.

## Règles de travail

- **Langue** : l'interface est en français par défaut. Tout nouveau texte visible passe par `const tx = useTx()` (dans `@/contexts/LanguageContext`) : `tx("Texte FR", "English text")`. Hors composant, utiliser `pickLang(language, fr, en)`.
- **Valeurs stockées** : elles restent en français (statuts, noms d'articles du panier, types de contrat).
- **Pas de fausses données** : pas de faux chiffres, de faux scores de « match » ni de fausses offres d'entreprises réelles. Si la donnée n'existe pas, afficher un état vide utile.
- **Sécurité** :
  - Toute règle métier passe par une fonction SQL `SECURITY DEFINER` ou une politique RLS, pas seulement par l'interface.
  - Ne jamais ouvrir ni lire `.env`.
- **URL publiques** : utiliser `SITE_URL` (`src/lib/seo.ts`), jamais `window.location.origin`, pour tout lien partagé (QR codes, WhatsApp, e-mails).
- **Vérifier** avant de dire « terminé » :
  - `npx tsc --noEmit -p tsconfig.app.json`, puis `npx eslint <fichiers modifiés>` ;
  - un contrôle dans le navigateur, en FR et en EN.

## Design : règles anti « rendu IA »

Le système complet est dans `DESIGN.md`. À lire avant toute modification visuelle.

### Interdits

- Dégradés décoratifs : violet ou bleu vers cyan, halos flous animés, texte en dégradé (`bg-clip-text`). Une seule couleur d'accent par écran.
- Ombres lourdes (`shadow-xl`, `shadow-2xl`, ombres colorées) sur les cartes et les boutons. Une bordure de 1 px suffit.
- Glassmorphism (`backdrop-blur` plus fond translucide) en dehors de l'en-tête collant.
- Emojis dans les titres ou les boutons. Icônes Lucide de 16 px dans les boutons, 20 px maximum ailleurs.
- Boutons surdimensionnés : ne jamais surcharger la hauteur d'un `<Button>` (`h-12`, `py-6`, `px-8`, `text-lg`). Utiliser `size` :
  - `sm` = 32 px : actions secondaires, listes et cartes ;
  - `default` = 36 px : formulaires ;
  - `lg` = 40 px : appel principal d'une page ;
  - `xl` = 44 px : un seul par page de vente au maximum.
- `rounded-full` ou `rounded-2xl` sur les boutons. Les boutons utilisent le rayon du système (`rounded-md`).
- Animations d'entrée en cascade (`motion` avec `delay: i * 0.1`) sur les listes de données. Autorisé seulement sur la page d'accueil, une fois.
- Textes génériques (« Révolutionnez », « Libérez votre potentiel », « solution innovante »). Écrire concret : chiffres réels, lieux (Libreville, Port-Gentil), délais, prix en FCFA.
- Badges « IA » ou « Matching IA activé » sans fonction réelle derrière.
- Icônes décoratives « IA » : `Sparkles`, `Zap`, `Rocket`, `Crown`, `PartyPopper`, `Wand2`. Chaque icône doit représenter ce que dit le texte à côté (`Send` pour publier, `GraduationCap` pour une école, `Smartphone` pour un paiement mobile). Sinon, pas d'icône.
- Images générées par IA, y compris pour les démos. Portraits de démo : `src/data/demoPhotos.ts` (vraies photos Unsplash). Logos de paiement : les fichiers officiels de `src/assets/payments`.
- Faux scores de « match » en pourcentage sur des maquettes ou des démos.
- Surtitres en MAJUSCULES espacées (`uppercase tracking-[0.2em]`) et numérotation décorative (`01 / 02 / 03`).
- Point final à la fin d'un titre.
- Grilles de 3 ou 4 cartes identiques avec une icône centrée. Préférer une liste, une mise en page asymétrique, ou adaptée au contenu.
- Éléments flottants animés en boucle (pastilles qui montent et descendent) et maquettes surdimensionnées. Une maquette d'interface reste plus petite que le texte qu'elle illustre.

### Textes

- Français naturel, direct, à la voix active. Phrases courtes.
- Mots bannis : « Révolutionnez », « Propulsez », « Découvrez comment », « Solution tout-en-un », « À l'ère du numérique », « Plongez dans », « En conclusion », « Libérez votre potentiel », « innovant ».
- Pas de listes où chaque ligne commence par un mot en gras suivi de deux-points.
- Libellés de bouton : 1 à 3 mots, un verbe (« Créer mon PorteCV », « Publier », « Payer »).

### À faire

- Hiérarchie par la taille et la graisse du texte, pas par la couleur.
- Titres en `font-display` (Playfair) seulement sur les pages publiques. Les espaces connectés utilisent `font-sans` en `font-semibold`.
- Espacements sur la grille de 4 px : `gap-2`, `gap-3`, `gap-4`, `p-4`, `p-5`, `py-10`. Largeur de lecture `max-w-3xl` pour les listes.
- Chiffres en `tabular-nums`.
- États obligatoires pour chaque écran qui charge des données : chargement (squelette ou `Loader2`), vide (phrase plus action), erreur (toast).
- Accessibilité :
  - contraste AA ;
  - `aria-label` sur les boutons à icône seule ;
  - `aria-pressed` sur les filtres ;
  - focus visible (déjà dans `button.tsx`).
- Mobile d'abord : tester à 375 px, avec des zones tactiles d'au moins 32 px. Pas de défilement horizontal, sauf pour les rangées de filtres.

### Style Apple (Human Interface Guidelines), adapté au web

PorteCV est une application web React, pas une app iOS native. Ces principes des HIG s'appliquent quand ils ne contredisent pas les règles ci-dessus :
- Sur mobile, zone tactile de 44 × 44 px minimum pour les actions principales (marge ou `min-h-11` autour d'un bouton `sm` si besoin). Respecter les zones sûres (`env(safe-area-inset-*)`) pour les barres fixes.
- Animations : ressorts courts (`framer-motion` avec `type: "spring"`), interruptibles, jamais de boucle décorative. Respecter `prefers-reduced-motion`.
- Mode sombre adaptatif et contraste AA dans les deux thèmes.
- Translucidité réservée à l'en-tête collant et aux feuilles du bas (bottom sheets). Pas de cartes en verre.
- Espacements sur la grille de 4 px (compatible avec la grille de 8 pt d'Apple).
- Si les skills `apple-design` ou `mobile-ios-design` sont installés, s'en servir pour auditer les écrans mobiles.

## Stratégie produit, business et pertinence

Posture : **associé sceptique**, pas exécutant enthousiaste. Avant de construire une nouvelle fonction, se demander si elle aide quelqu'un à **payer** ou à **revenir**. Analyses : `docs/ANALYSE_STRATEGIQUE.md` et `reports/Étude de marché PorteCV Gabon.md` (verdict PIVOT, environ 52/100).

Positionnement retenu : **« le CV signé par l'école »**. On vend la preuve (certification par l'école, vérification publique par QR code) et la convention de stage numérique, pas un accès à des CV en volume. Cibles dans l'ordre : écoles privées professionnalisantes de Libreville, leurs entreprises d'accueil, relais (cabinets, pages d'offres), puis PME. Fonctions gelées : jeu, baromètre.

### Les 5 critères

1. **Douleur réelle** : qui souffre, et combien ça lui coûte aujourd'hui (temps, argent, mauvais recrutement) ? Une douleur chez quelqu'un qui ne paie pas ne suffit pas.
2. **Disposition à payer** : qui paie, combien, et par quel moyen (Airtel Money, Moov Money) ? Une concurrence gratuite (PNPE) impose une raison claire de payer.
3. **Distribution** : par quel canal précis arrivent les utilisateurs et les payeurs (écoles, WhatsApp, terrain) ? « Ils viendront » n'est pas un canal.
4. **Concurrence** : ce que font déjà TAF Gabon, Emploi.ga et le PNPE, et ce qui est difficile à copier (la certification par les écoles).
5. **MVP strict** : la plus petite version qui prouve qu'on paie. Refuser ce qui ne sert pas cette preuve.

### Verdict attendu

Score sur 100 :

| Critère | Points |
|---|---|
| Problème | 30 |
| Distribution | 35 |
| Monétisation | 20 |
| Faisabilité | 15 |

- Verdict : **GO** (70 et plus), **PIVOT** (45 à 69) ou **KILL** (moins de 45), avec une raison en une phrase.
- Un **test terrain de 7 jours** : actions par jour, signal attendu chiffré, règle de décision.
- Ne jamais présenter une hypothèse comme un fait. Pas de taille de marché inventée.

## Outils de design (optionnels)

Si des skills de design sont installés (voir `docs/DESIGN_TOOLING.md`), les utiliser pour relire une interface avant livraison. Les règles ci-dessus restent prioritaires.

Si les skills `frontend-design`, `unslop` (audit visuel) et `humanizer` (réécriture des textes) sont installés, lancer un audit avec `unslop` et `humanizer` avant de valider une modification visuelle ou un texte. S'ils ne le sont pas, appliquer les règles ci-dessus à la main.
