# Système de design PorteCV

Les sources de vérité sont `src/index.css` (variables CSS), `tailwind.config.ts` et `src/components/ui/*`.
Ce document décrit comment les utiliser. Toute nouvelle page s'y conforme.

## 1. Personnalité

Sérieux, fiable, local. PorteCV certifie des parcours : l'interface doit inspirer confiance, comme un relevé de notes bien mis en page, pas comme une startup « tech ».
Concrètement :
- fonds clairs et calmes ;
- une couleur d'action (bleu) ;
- un accent chaud rare (or) pour ce qui est certifié ou premium.

## 2. Couleurs (tokens)

| Token | Usage | Valeur claire |
|---|---|---|
| `background` | fond de page | #F5FAFF |
| `card` | cartes, panneaux | blanc |
| `foreground` | texte principal | ardoise foncé |
| `muted` / `muted-foreground` | fonds secondaires, texte d'aide | gris bleuté |
| `primary` | action principale, liens, focus | #136AD5 |
| `secondary` | fonds sombres (pied de page) | marine |
| `accent` (or) | badges « certifié », « premium », avec parcimonie | #F5B01B |
| `destructive` | erreurs, suppression | rouge |
| `emerald-600/700` | « Entreprise vérifiée », « Certifié par l'école », recruté | vert |
| `amber` | en attente | ambre |

Règles :
- Jamais de couleur codée en dur (`bg-blue-500`, `text-slate-900`) pour l'interface. Utiliser les tokens, qui gèrent le mode sombre.
- Une seule couleur saturée dominante par écran : `primary`.

## 3. Typographie

| Rôle | Classe |
|---|---|
| Titre de page publique | `font-display text-3xl md:text-4xl font-semibold tracking-tight` |
| Titre d'espace connecté | `text-2xl md:text-3xl font-semibold` (police par défaut) |
| Titre de section ou de carte | `text-lg font-semibold` ou `text-base font-semibold` |
| Texte courant | `text-sm` (interface), `text-base` (pages de lecture) |
| Aide, méta | `text-xs text-muted-foreground` |
| Chiffres | ajouter `tabular-nums` |

Polices :
- DM Sans (texte) ;
- Playfair Display (titres publics) ;
- Inter (PorteCV « Medium » uniquement).

## 4. Espacement et formes

- Grille de 4 px. Conteneur : `container mx-auto px-4`.
- Sections publiques : `py-10 md:py-14`.
- Cartes :
  - `rounded-lg border bg-card p-4` ou `p-5` ;
  - aucune ombre au repos, `hover:border-primary/40` si la carte est cliquable.
- Rayon : `--radius` = 8 px.
  - Boutons et champs : `rounded-md`.
  - Cartes : `rounded-lg` ou `rounded-xl`.
  - Pilules : seulement les filtres et les badges.

## 5. Boutons

| `size` | Hauteur | Quand |
|---|---|---|
| `sm` | 32 px | dans les cartes, listes, barres d'outils |
| `default` | 36 px | formulaires, dialogues |
| `lg` | 40 px | action principale d'une page |
| `xl` | 44 px | appel principal d'une page de vente (un seul) |
| `icon` | 36 × 36 | icône seule, avec `aria-label` |

| `variant` | Quand |
|---|---|
| `default` | une seule action principale par zone |
| `outline` | action secondaire (bordure 1 px neutre) |
| `ghost` | action tertiaire, liens d'action dans les listes |
| `destructive` | supprimer, refuser définitivement |
| `gold`, `hero`, `hero-outline` | pages marketing uniquement |

Ne pas surcharger `h-*`, `px-*`, `text-*` ni `rounded-*` sur un `<Button>`. Si une taille manque, l'ajouter dans `button.tsx`.

## 6. Composants récurrents

- **Mise en page** : `PageShell` (titre, sous-titre, actions, SEO) pour toute nouvelle page interne ou publique simple.
- **Statuts de candidature** : `applicationStepLabel()` (`src/lib/applications.ts`) et `Badge`.
- **Offres** : `formatSalary()`, `timeAgo()`, `contractLabel()`, `whatsappShareUrl()` (`src/lib/jobs.ts`).
- **Badge entreprise vérifiée** : icône `BadgeCheck` emerald avec le libellé « Vérifiée ».
- **États** :
  - chargement : `Skeleton` pour les listes, `Loader2` centré sinon ;
  - vide : une phrase et une action ;
  - erreur : toast `destructive`.

## 7. Mouvement

- Transitions de couleur de 150 ms maximum.
- Pas d'animations décoratives en boucle (halos, rotations).
- `framer-motion` est réservé à la page d'accueil et au constructeur de PorteCV.
- Respecter `prefers-reduced-motion`.

## 8. Contrôle avant livraison

- [ ] Rendu à 375 px et à 1280 px, en clair et en sombre.
- [ ] FR et EN : aucun texte français restant en mode anglais, sauf les données.
- [ ] Aucun bouton surdimensionné, une seule action principale par zone.
- [ ] États de chargement, vide et erreur présents.
- [ ] Contraste AA, focus visible, libellés ARIA sur les icônes seules.
