# Outils de design pour Claude Code

Les règles du projet sont déjà écrites dans `CLAUDE.md` et `DESIGN.md`. Claude les lit automatiquement, aucun outil n'est nécessaire pour qu'il les applique.

Les skills ou plugins de design (hallmark, ui-ux-pro-max, impeccable, taste-skill, emilkowalski, vercel-labs, awesome-design-md…) sont du code tiers.

**Lisez le dépôt avant d'installer** : un skill peut exécuter des commandes sur votre machine. Installez-les vous-même, depuis un terminal, dans le dossier du projet.

## Installer un skill depuis GitHub

```powershell
git clone --depth 1 https://github.com/<auteur>/<depot>.git $env:TEMP\skill-a-verifier
```

1. Ouvrez le dossier téléchargé et vérifiez :
   - le fichier `SKILL.md` ;
   - les scripts (`.sh`, `.py`, `.js`) : ils ne doivent pas faire d'appels réseau inattendus ni contenir de commandes destructrices.
2. Copiez **seulement** le dossier du skill dans le projet :

```powershell
New-Item -ItemType Directory -Force .claude\skills
```

```powershell
Copy-Item -Recurse $env:TEMP\skill-a-verifier\<dossier-du-skill> .claude\skills\
```

3. Redémarrez Claude Code. Le skill apparaît dans la liste et s'utilise en le nommant (« utilise le skill impeccable pour relire la page /jobs »).

## Installer via la place de marché de plugins

Si l'auteur publie une marketplace :

```
/plugin marketplace add <auteur>/<depot>
```

```
/plugin install <nom-du-plugin>
```

## Ordre de priorité

1. `CLAUDE.md` (règles anti « rendu IA », boutons, langue).
2. `DESIGN.md` (tokens, typographie, composants).
3. Le skill installé, comme relecture complémentaire.

Si un skill contredit `DESIGN.md` (par exemple, il propose des dégradés ou des boutons de 48 px), c'est `DESIGN.md` qui s'applique.
