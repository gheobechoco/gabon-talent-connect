# PorteCV Wizard Visual Flow & UI Reference

## Wizard Layout Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PorteCV Premium Wizard                             │
├──────────────┬──────────────────────────────┬──────────────────────────────┤
│              │                              │                              │
│  SIDEBAR     │      FORM SECTION           │   LIVE PREVIEW               │
│  (Left)      │      (Center)                │   (Right)                    │
│              │                              │                              │
│ PorteCV      │  ┌─────────────────────┐   │ ┌──────────────────────────┐ │
│              │  │ Step Title          │   │ │   PREVIEW HEADER         │ │
│ ┌──────────┐ │  │ Instruction Text    │   │ │ [👤 Avatar] Name        │ │
│ │ 👤 1     │ │  │                     │   │ │ City, Email              │ │
│ │COORDONNÉES │ │ ├─────────────────────┤  │ └──────────────────────────┘ │
│ │✓        │ │  │ Prénom:    [_____]  │   │                              │
│ ├──────────┤ │  │ Nom:       [_____]  │   │ ┌──────────────────────────┐ │
│ │ 💼 2     │ │  │ Email:     [_____]  │   │ │ 💼 EXPÉRIENCE    [v]     │ │
│ │EXPÉRIENCE │ │  │ Téléphone: [_____]  │   │ ├──────────────────────────┤ │
│ ├──────────┤ │  │ Ville:     [_____]  │   │ │ Job Title                │ │
│ │ 🎓 3     │ │  │ Photo URL: [_____]  │   │ │ Company • Dates          │ │
│ │FORMATION │ │  │                     │   │ │ Description...           │ │
│ ├──────────┤ │  └─────────────────────┘   │ └──────────────────────────┘ │
│ │ ⚙️  4     │ │                            │                              │
│ │COMPÉTENCES │                             │ ┌──────────────────────────┐ │
│ ├──────────┤ │  Current Step: 1 / 9       │ │ 🎓 FORMATION     [>]     │ │
│ │ 🎯 5     │ │                            │ │ (collapsed)              │ │
│ │PROFIL    │ │                            │ └──────────────────────────┘ │
│ ├──────────┤ │                            │                              │
│ │ 🌍 6     │ │                            │ ... (more sections)          │
│ │LANGUES   │ │                            │                              │
│ ├──────────┤ │                            │ ┌──────────────────────────┐ │
│ │ ➕ 7     │ │                            │ │ 🌍 LANGUES (public)      │ │
│ │OPTIONNEL │ │                            │ └──────────────────────────┘ │
│ ├──────────┤ │                            │                              │
│ │ 🎨 8     │ │                            │ (sticky, top: 8)             │
│ │PERSONNA. │ │                            │                              │
│ ├──────────┤ │                            │                              │
│ │ ✅ 9     │ │                            │                              │
│ │FINALISER │ │                            │                              │
│ └──────────┘ │                            │                              │
│              │                            │                              │
│ ┌──────────┐ │                            │                              │
│ │ Quitter  │ │                            │                              │
│ │ plus tard│ │                            │                              │
│ └──────────┘ │                            │                              │
│              │                            │                              │
└──────────────┴──────────────────────────────┴──────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ BOTTOM NAVIGATION BAR (fixed)                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ ← Retour  |  Étape 1 / 9             [Continuer →]  [💾]  [🚀 Publier]     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Step Progression & Data Flow

```
START
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 1: COORDONNÉES (👤)                                        │
│ Input: first_name, last_name, email, phone, location, photo    │
│ Output: sections.personal                                      │
│ Autosave: PUT /api/portecv/draft                               │
│ Next: → Step 2                                                 │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 2: EXPÉRIENCE (💼)                                         │
│ Input: job_title, company, location_work, contract_type,       │
│        start_date, end_date, description                       │
│ Output: sections.experience                                    │
│ Autosave: PUT /api/portecv/draft                               │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 3: FORMATION (🎓)                                          │
│ Input: institution, diploma, specialization, level,            │
│        start_date, end_date                                    │
│ Output: sections.education                                     │
│ Autosave: PUT /api/portecv/draft                               │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 4: COMPÉTENCES (⚙️)                                        │
│ Input: technical_skills (comma-sep), soft_skills (comma-sep)   │
│ Output: sections.skills (split into arrays)                    │
│ Autosave: PUT /api/portecv/draft                               │
│ Preview: Skills display as badges                              │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 5: PROFIL PROFESSIONNEL (🎯)                               │
│ Input: professional_tagline, professional_summary              │
│ Output: sections.professional_profile                          │
│ Autosave: PUT /api/portecv/draft                               │
│ Preview: Tagline + summary in header expandable section        │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 6: LANGUES (🌍)                                            │
│ Input: native_language, other_languages (comma-sep)            │
│ Output: sections.languages (split other_languages into array)  │
│ Autosave: PUT /api/portecv/draft                               │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 7: SECTIONS OPTIONNELLES (➕)                              │
│ Input: projects, certifications, interests                     │
│ Output: sections.optional                                      │
│ Autosave: PUT /api/portecv/draft                               │
│ Preview: Displayed in collapsible "Plus d'infos" section       │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 8: PERSONNALISATION (🎨)                                   │
│ Input: theme, visibility, contact_preferences                  │
│ Output: theme, visibility fields in root payload               │
│ Autosave: PUT /api/portecv/draft                               │
│ Navigation: ← Back | Next →                                    │
└─────────────────────────────────────────────────────────────────┘
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ Step 9: FINALISATION (✅)                                       │
│ Display: Celebration screen + "Tout est en place!" message     │
│ Button: 🚀 Publier mon PorteCV                                 │
│ On Click:                                                      │
│   1. Show confirmation dialog                                  │
│   2. POST /api/portecv with full payload                       │
│   3. Receive {id, student_id, created_at}                      │
│   4. Navigate to /student/portecv/preview/:id                  │
└─────────────────────────────────────────────────────────────────┘
  ↓
PUBLISHED PORTFOLIO
```

---

## Live Preview Sections (Expandable)

### Header (Always Visible)
```
┌─────────────────────────────────┐
│ 🎨 Teal Gradient Background    │
│                                 │
│  [👤] Name                      │
│  City, Email                    │
│                                 │
└─────────────────────────────────┘
```

### Professional Profile (Expandable)
```
┌─────────────────────────────────┐
│ 🎯 PROFIL PROFESSIONNEL         │
├─────────────────────────────────┤
│ Tagline / Professional Title    │
│ Professional Summary (brief)    │
└─────────────────────────────────┘
```

### Experience (Expandable)
```
┌─────────────────────────────────┐
│ 💼 EXPÉRIENCE          [v]      │
├─────────────────────────────────┤
│ (collapsed)                     │
│                                 │
│ OR when expanded:               │
│                                 │
│ Job Title                       │
│ Company • Location              │
│ Start Date — End Date           │
│ Description (first 3 lines)     │
└─────────────────────────────────┘
```

### Education (Expandable)
```
┌─────────────────────────────────┐
│ 🎓 FORMATION           [>]      │
├─────────────────────────────────┤
│                                 │
│ (expanded):                     │
│                                 │
│ Diploma Level                   │
│ Institution Name                │
│ Specialization                  │
│ Year Start — Year End           │
└─────────────────────────────────┘
```

### Skills (Expandable)
```
┌─────────────────────────────────┐
│ ⚙️  COMPÉTENCES         [v]      │
├─────────────────────────────────┤
│ Technical Skills:               │
│ [JavaScript] [React]  [Python]  │
│                                 │
│ Soft Skills:                    │
│ [Communication] [Leadership]    │
└─────────────────────────────────┘
```

### Languages (Expandable)
```
┌─────────────────────────────────┐
│ 🌍 LANGUES             [v]      │
├─────────────────────────────────┤
│ Langue maternelle: Français     │
│                                 │
│ Autres langues:                 │
│ • Anglais                       │
│ • Espagnol                      │
│ • Chinois                       │
└─────────────────────────────────┘
```

### Optional (Expandable)
```
┌─────────────────────────────────┐
│ ➕ PLUS D'INFOS         [>]     │
├─────────────────────────────────┤
│                                 │
│ Certifications, Projets,        │
│ Centres d'intérêt...            │
│                                 │
└─────────────────────────────────┘
```

### Footer
```
┌─────────────────────────────────┐
│ Visibilité: 🌍 Public           │
│          (or 🏫 École / 🔗 Privé)│
└─────────────────────────────────┘
```

---

## Form Field Examples

### Step 1: Coordinates
```
[Prénom: ____________________] [Nom: ____________________]
[Email: ____________________]
[Téléphone: ________________] [Ville: __________________]
[Photo URL: ________________________________________________]
```

### Step 2: Experience
```
[Intitulé de poste: __________________]
[Employeur: __________________________]
[Ville: ______] [Type: CDI▼ CDD▼ Stage▼]
[Date début: 2025-01▼] [Date fin: 2025-12▼]
[Description:
________________________________________________________________
________________________________________________________________]
```

### Step 4: Skills
```
Compétences techniques (virgule séparées):
[JavaScript, React, Python, SQL, Node.js]

Compétences personnelles:
[Communication, Leadership, Teamwork, Problem Solving]
```

---

## Color Scheme

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Sidebar BG | Teal-700 | #0d9488 | Main nav background |
| Sidebar Text | White | #ffffff | Nav text |
| Active Step | Teal-100 | #ccfbf1 | Current step bg |
| Active Border | White | #ffffff | Step indicator border |
| Skill Badge (Tech) | Teal-100/800 | #ccfbf1 / #134e4a | Technical skills |
| Skill Badge (Soft) | Gray-100/800 | #f3f4f6 / #1f2937 | Soft skills |
| Border | Gray-200 | #e5e7eb | Section dividers |
| Muted Text | Gray-600 | #4b5563 | Helper text |
| Button BG | Primary/Green | #3b82f6 / #16a34a | Action buttons |
| Success BG | Green-50 | #f0fdf4 | Success message |
| Success Border | Green-200 | #bbf7d0 | Success container |

---

## Responsive Breakpoints

| Breakpoint | Sidebar | Form | Preview |
|-----------|---------|------|---------|
| Mobile (< 640px) | Hidden/Hamburger | Full width | Full width |
| Tablet (640-1024px) | Collapsed | 70% | 30% |
| Desktop (> 1024px) | 16.67% (w-64) | 50% | 33.33% |

---

## Keyboard Navigation (Future)

| Key | Action |
|-----|--------|
| Tab | Navigate between form fields |
| Shift+Tab | Navigate backward |
| Enter | Submit form (if last field) |
| Escape | Close dialog (if any) |
| Arrow Up | Previous step (sidebar focused) |
| Arrow Down | Next step (sidebar focused) |

---

## Animations

- **Expand/Collapse:** 200ms ease-in-out (ChevronDown icon rotates)
- **Fade In:** Form sections slide in on step change
- **Badge Appearance:** Stagger delay for skill badges
- **Highlight Active:** Border-left slides in for active step

---

## Accessibility Features

✅ **Semantic HTML:** `<form>`, `<nav>`, `<section>`, `<button>`  
✅ **ARIA Labels:** Form labels + accessibility descriptions  
✅ **Color Contrast:** All text meets WCAG AA standards  
✅ **Focus States:** Visible focus ring on buttons + inputs  
✅ **Tab Order:** Logical left-to-right, top-to-bottom  
✅ **Error Messages:** Clear inline validation (future)  
✅ **Screen Reader:** Descriptive button text, icon alt text  

---

## File Size Reference

| File | Size | Gzipped |
|------|------|---------|
| JS Bundle | 1,011 KB | 283.5 KB |
| CSS Bundle | 81.54 KB | 14 KB |
| HTML | 1.62 KB | 0.68 KB |
| Total | **1,094 KB** | **298 KB** |

---

**Visual Reference v1.0**  
Last Updated: 2025-01-04
