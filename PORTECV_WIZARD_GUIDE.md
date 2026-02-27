# PorteCV Premium - Wizard 7 Étapes

## 📋 Vue d'ensemble

Un wizard complet (7 étapes) pour créer un portfolio professionnel moderne adapté à ta structure de composants existante.

## 🎯 7 Étapes du Wizard

### 1️⃣ **Étape 1: PROFIL** (Hero)
- **Composant**: `HeroStep` dans `PortecvCreate.tsx`
- **Champs**:
  - Nom complet
  - Titre professionnel
  - Tagline (accroche)
  - Description
  - Photo de profil (URL)

### 2️⃣ **Étape 2: VIDÉO & LANGUES** (VideoAndLanguageStep)
- **Composant**: `src/components/wizard/VideoAndLanguageStep.tsx`
- **Champs Vidéo**:
  - URL YouTube/Vimeo
  - Titre & sous-titre
  - Transcription (optionnelle)
  - Aperçu en direct
  
- **Champs Langues** (jusqu'à 5):
  - Sélection langue avec drapeaux (🇫🇷, 🇬🇧, etc.)
  - Niveau CECRL (A1 → C2)
  - URL audio optionnelle
  - Marque "langue maternelle"

### 3️⃣ **Étape 3: COMPÉTENCES** (SkillsStep)
- **Composant**: `src/components/wizard/SkillsStep.tsx`
- **Suite Office** (jusqu'à 5):
  - Word, Excel, PowerPoint, Google Docs, etc.
  - Description & niveau (%)
  - Slider interactif
  
- **Outils de Gestion** (jusqu'à 5):
  - Canva, Trello, Asana, Figma, etc.
  - Description & niveau (%)
  
- **Expériences Professionnelles** (jusqu'à 3):
  - Entreprise, poste, période
  - 3 compétences clés avec pourcentages
  - Résultat chiffré

### 4️⃣ **Étape 4: DOCUMENTS** (DocumentsStep)
- **Composant**: `src/components/wizard/DocumentsStep.tsx`
- **Carrousel de 5 documents**:
  - Titre, type (CV, Certificat, Diplôme, etc.)
  - Description
  - Badge (Mis à jour, Nouveau, Premium, Certifié)
  - **Upload PDF** jusqu'à 10MB
  - **Sélection couleur** (8 gradients)
  - Aperçu de taille automatique

### 5️⃣ **Étape 5: RENDEZ-VOUS** (AppointmentStep)
- **Composant**: `src/components/wizard/AppointmentStep.tsx`
- **Intégration Calendly**:
  - Validation URL Calendly
  - Titre & sous-titre CTA
  - Email de notification
  - Toggle notifications
  - **Aperçu Calendly intégré**

### 6️⃣ **Étape 6: CONTACT** (FooterStep)
- **Composant**: `src/components/wizard/FooterStep.tsx`
- **Informations de Contact**:
  - Email, téléphone, localisation
  - LinkedIn, GitHub, Twitter, WhatsApp
  - Description personnelle
  - Crédit développeur
  - **Aperçu live du footer**

### 7️⃣ **Étape 7: APERÇU & PUBLICATION** (PreviewExportStep)
- **Composant**: `src/components/wizard/PreviewExportStep.tsx`
- **Fonctionnalités**:
  - ✅ Validation complète du portfolio
  - 📊 Résumé des éléments (compétences, langues, docs, etc.)
  - 📱 Aperçu du portfolio
  - 💾 Télécharger JSON
  - 📦 Télécharger ZIP (portfolio complet)
  - 🔗 Partager le portfolio
  - ✨ **Publier le Portfolio**

## 📊 Structure de Données

```typescript
interface PortfolioData {
  hero: { name, title, tagline, description, photo, ... }
  video: { url, transcript, title, subtitle }
  languages: [{ code, name, flag, level, audioUrl, isNative }]
  digitalSkills: {
    officeSuite: [{ name, description, percentage }]
    managementTools: [{ name, description, percentage }]
  }
  experiences: [{
    company, position, period, 
    skills: [{ name, percentage }],
    result
  }]
  documents: [{
    title, type, description, size, badge, color, file
  }]
  appointment: {
    title, subtitle, notificationEmail, calendlyUrl, showNotifications
  }
  footer: {
    description, email, phone, location,
    linkedinUrl, githubUrl, twitterUrl, whatsappUrl,
    developerCredit
  }
  metadata: { createdAt, updatedAt, version, locale }
}
```

## 🔄 Navigation & Sauvegarde

### Sauvegarde Automatique (Autosave)
- **Intervalle**: 2 secondes après modification
- **Endpoint**: `PUT http://localhost:4000/api/portecv/draft`
- **LocalStorage**: Sauvegarde du `draftId` pour récupération ultérieure
- **Anonyme**: Les utilisateurs non connectés peuvent sauvegarder des brouillons

### Boutons de Navigation
- **← Précédent**: Revient à l'étape précédente
- **Suivant →**: Va à l'étape suivante (vérif rapide)
- **✨ Publier**: Publication finale → `/student/portecv/preview/{id}`

### Barre de Progression
- Affiche l'étape actuelle et le pourcentage
- Gradient teal-500 to teal-600

## 🎨 UI/UX Features

### Aperçu Live Sidebar
- Vue mobile du portfolio en temps réel
- Scroll synchronisé avec le formulaire
- Mise à jour instantanée

### Sidebar Navigation
- Étapes complétées marquées ✓
- Étape actuelle surlignée avec border-left blanc
- Info brouillon: ID sauvegardé automatiquement
- Bouton "Quitter" pour naviguer vers l'accueil

### Header Progress
- Titre de l'étape
- Numéro (x / 7)
- Barre de progression visuelle

### Validations
- **Étape 5 (Calendly)**: URL valide requise
- **Étape 7**: Vérification complète avant publication
  - Nom complet ✓
  - Titre professionnel ✓
  - Vidéo ✓
  - Calendly ✓
  - Email de contact ✓
  - Au moins 1 langue ✓

## 🚀 Utilisation

### Démarrer le Wizard
```bash
# Frontend
npm run dev  # Port 5173 (Vite)

# Backend (server stub)
cd server && npm install && node index.js  # Port 4000
```

### Créer un Portfolio
1. Aller à `http://localhost:5173/student/portecv/create`
2. Remplir les 7 étapes (pas d'authentification requise)
3. Le brouillon est **sauvegardé automatiquement** en localStorage + serveur
4. Cliquer "✨ Publier le Portfolio" pour finaliser
5. Redirection vers `/student/portecv/preview/{id}`

### Récupérer un Brouillon
- Le `draftId` est stocké dans `localStorage` sous la clé `portecv_draft_id`
- À la prochaine visite, les données sont restaurées automatiquement

## 📁 Fichiers Créés

```
src/
├── types/
│   └── portfolio.ts                    # Interface PortfolioData + defaults
├── components/wizard/
│   ├── VideoAndLanguageStep.tsx        # Étape 2
│   ├── SkillsStep.tsx                  # Étape 3
│   ├── DocumentsStep.tsx               # Étape 4
│   ├── AppointmentStep.tsx             # Étape 5
│   ├── FooterStep.tsx                  # Étape 6
│   └── PreviewExportStep.tsx           # Étape 7
└── pages/student/
    └── PortecvCreate.tsx               # Wizard principal (étapes 1-7)
```

## ✨ Prochaines Étapes (Optionnelles)

### À Court Terme
- [ ] Remplacer `HeroStep` par le vrai composant `Hero.tsx`
- [ ] Intégrer `VideoAndLanguage.tsx` existant si compatible
- [ ] Tester autosave et restauration de brouillon
- [ ] Valider upload PDF et génération ZIP

### À Moyen Terme
- [ ] Connexion à Supabase pour authentification réelle
- [ ] Stockage persistent des fichiers (S3 / Cloudinary)
- [ ] Intégration Stripe pour paiements
- [ ] Export HTML complet du portfolio

### À Long Terme
- [ ] Thèmes personnalisables (6+ templates)
- [ ] Éditeur WYSIWYG pour sections
- [ ] Collaboration (partage d'édition avec amis)
- [ ] Analytics (vue par recruteurs)

## 🐛 Dépannage

### Le wizard ne s'affiche pas
→ Vérifier que `/student/portecv/create` est **public** (pas protégé par RequireAuth)

### Les brouillons ne se sauvegardent pas
→ Vérifier que le serveur accepte les drafts anonymes:
```bash
curl -X PUT http://localhost:4000/api/portecv/draft \
  -H "Content-Type: application/json" \
  -d '{...}'  # Pas d'en-têtes requis
```

### Les documents PDF ne s'uploadent pas
→ Fichiers stockés dans `formData.documents[].file` en mémoire (à implémenter: upload réel vers S3/Cloudinary)

### Calendly ne s'affiche pas en aperçu
→ Vérifier l'URL: `https://calendly.com/votreprenom` (sans `/`)
