# PorteCV Premium 9-Step Wizard Guide

## Overview

The redesigned PorteCV creation flow now features a **professional 9-step wizard** inspired by LiveCareer's UX, with a sidebar navigation, live preview, and comprehensive portfolio data collection.

---

## Wizard Steps

### Step 1: **COORDONNÉES** (Coordinates)
**Icon:** 👤

Collect essential personal identification and contact information:
- **Prénom** (First name) *
- **Nom** (Last name) *
- **Email** * 
- **Téléphone** (Phone)
- **Ville** (City) *
- **Photo de profil** (Profile photo) - URL input

**Guidance:** "Commencez par compléter vos coordonnées" (Start by completing your coordinates)

**Purpose:** Establishes the student's identity and makes them contactable by recruiters and schools.

---

### Step 2: **EXPÉRIENCE** (Experience)
**Icon:** 💼

Capture professional and internship experience:
- **Intitulé de poste** (Job title) *
- **Employeur** (Employer) *
- **Ville** (Work location)
- **Type de contrat** (Contract type) - Select from CDI, CDD, Stage, Alternance
- **Date de début** (Start date) - Month picker
- **Date de fin** (End date) - Month picker
- **Description** (Responsibilities & achievements)

**Guidance:** "Saisissez maintenant une de vos expériences. Commencez par décrire vos expériences professionnelles..."

**Purpose:** Documents work history, internships, and volunteer experience relevant to job applications.

---

### Step 3: **FORMATION** (Education)
**Icon:** 🎓

Record academic credentials:
- **Nom de l'établissement** (Institution name) *
- **Diplôme** (Degree level) * - BAC, BAC+1, BAC+2, BAC+3, BAC+5
- **Domaine d'étude** (Specialization) - Optional
- **Année de début** (Start year)
- **Année de fin** (End year)

**Guidance:** "Poursuivons avec votre formation. Vos formations sont importantes..."

**Purpose:** Highlights educational background and qualifications (university, vocational, alternance, evening courses, professional training).

---

### Step 4: **COMPÉTENCES** (Skills)
**Icon:** ⚙️

List professional capabilities:
- **Compétences techniques** (Technical skills) - Comma-separated list
  - Example: "JavaScript, React, Python, SQL"
- **Compétences personnelles** (Soft skills) - Comma-separated list
  - Example: "Communication, Leadership, Travail d'équipe"

**Guidance:** "Explorez les compétences recommandées par intitulé de poste, secteur ou mot clé."

**Purpose:** Showcases both hard and soft skills; skills appear as badges in live preview.

---

### Step 5: **PROFIL PROFESSIONNEL** (Professional Profile)
**Icon:** 🎯

Create a professional narrative:
- **Titre / Accroche** (Tagline) * 
  - Example: "Développeur Full Stack passionné par l'innovation"
  - Max 120 characters (future: add counter)
- **Résumé professionnel** (Professional summary)
  - Multi-line textarea for detailed career summary, strengths, and objectives

**Guidance:** "Rédigez un profil professionnel doit résumer votre parcours de façon concise..."

**Purpose:** Provides a compelling narrative about the student's career direction and value proposition.

---

### Step 6: **LANGUES** (Languages)
**Icon:** 🌍

Record language proficiency:
- **Langue maternelle** (Native language) - Dropdown (default: Français)
- **Autres langues** (Other languages) - Comma-separated list
  - Example: "Anglais, Espagnol, Chinois"
  - Future: Add CEFR levels (A1–C2)

**Guidance:** "Quelles langues parlez-vous ? Ajoutez une langue."

**Purpose:** Indicates linguistic abilities; languages appear in expandable section in live preview.

---

### Step 7: **SECTIONS OPTIONNELLES** (Optional Sections)
**Icon:** ➕

Differentiate with additional accomplishments (optional):
- **Projets réalisés** (Projects) - Textarea
  - Personal or academic projects
- **Certifications & Distinctions** (Certifications)
  - Example: "Certification AWS, Prix d'Excellence"
- **Centres d'intérêt** (Interests)
  - Example: "Photographie, Entrepreneuriat, Sport"

**Guidance:** "Ceci est une étape facultative mais qui peut être un atout pour vous démarquer."

**Purpose:** Allows students to highlight unique achievements and differentiate themselves.

---

### Step 8: **PERSONNALISATION** (Customization)
**Icon:** 🎨

Tailor portfolio presentation:
- **Thème visuel** (Visual theme) - Select from:
  - Classique (Classic)
  - Moderne (Modern)
  - Minimaliste (Minimal)
  - Afrique (African)
- **Visibilité** (Visibility) - Select from:
  - 🌍 Public (searchable, visible to all)
  - 🏫 École uniquement (school-only access)
  - 🔗 Lien privé (private link sharing)
- **Préférence de contact** (Contact preference) - Select from:
  - ✉️ Email seulement (email only)
  - 📝 Formulaire de contact (contact form)
  - 📅 Calendly (integrated booking)

**Guidance:** "Personnalisez votre PorteCV"

**Purpose:** Allows students to control how their portfolio is presented and how they receive inquiries.

---

### Step 9: **FINALISATION** (Finalization)
**Icon:** ✅

Confirm and publish:
- **Status:** Celebration screen with checkmark
- **Call-to-Action:** "🚀 Publier mon PorteCV" (Publish my PorteCV)
- **Confirmation:** "Tout est en place ! Cliquez sur 'Publier' pour activer votre profil et commencer à recevoir des offres."

**Guidance:** "Félicitations ! 🎉 Votre PorteCV Premium est prêt à être publié."

**Purpose:** Final confirmation before publishing; triggers POST to `/api/portecv` and navigates to preview page.

---

## UI/UX Features

### Left Sidebar Navigation
- **Sticky position** (height: 100vh, overflow-y-auto)
- **Background:** Teal-700 (brand color)
- **Active step indicator:** White border-left + lighter background
- **Completed steps:** Green checkmark icon (✓)
- **Quick navigation:** Click any step to jump directly

### Form Section (Center)
- **Max-width:** 2/3 of content area (col-span-2)
- **Background:** White card with shadow
- **Spacing:** Generous gap-6 between form and preview
- **Form layout:** Responsive grid (2 columns on larger screens)

### Live Preview (Right Sidebar)
- **Max-width:** 1/3 of content area (col-span-1)
- **Sticky position:** top-8 offset for bottom navigation
- **Header card:** Teal gradient with avatar, name, location, email
- **Expandable sections:** Each section (Experience, Education, Skills, etc.) collapsible
- **Mobile responsive:** Constrained width (max-w-sm) for better display

### Bottom Navigation Bar
- **Position:** Fixed at bottom
- **Background:** White with top border
- **Left controls:** "← Retour" (Back), step counter (e.g., "Étape 1 / 9")
- **Right controls:** "Continuer →" (Continue) or "🚀 Publier mon PorteCV" (Publish)
- **Disabled state:** Back button disabled on step 1

---

## Data Model

### Payload Structure

```typescript
{
  student_id: uuid,
  school_id: uuid,
  visibility: "public" | "school_only" | "private_link",
  sections: {
    personal: {
      full_name: string,
      email: string,
      phone: string,
      location: string,
      photo: string (URL),
    },
    experience: {
      job_title: string,
      company: string,
      location_work: string,
      contract_type: "CDI" | "CDD" | "Stage" | "Alternance",
      start_date: string (YYYY-MM),
      end_date: string (YYYY-MM),
      description: string,
    },
    education: {
      institution: string,
      diploma: string,
      specialization: string,
      level: string,
      start_date: string (YYYY),
      end_date: string (YYYY),
    },
    skills: {
      technical_skills: string[],
      soft_skills: string[],
    },
    professional_profile: {
      tagline: string,
      summary: string,
    },
    languages: {
      native: string,
      other_languages: string[],
    },
    optional: {
      projects: string,
      certifications: string,
      interests: string,
    }
  }
}
```

---

## API Endpoints

### Create (Publish)
**Endpoint:** `POST /api/portecv`

**Headers:**
```
Content-Type: application/json
x-user-role: "student"
x-user-id: <user_id>
```

**Body:** Full payload (see above)

**Response:**
```json
{
  "id": "uuid",
  "student_id": "uuid",
  "created_at": "2025-01-04T10:00:00Z",
  "message": "PorteCV published successfully"
}
```

### Save Draft
**Endpoint:** `PUT /api/portecv/draft`

**Headers:**
```
Content-Type: application/json
x-user-role: "student"
x-user-id: <user_id>
```

**Body:** Partial or full payload

**Response:**
```json
{
  "draftId": "uuid",
  "message": "Draft saved"
}
```

### Fetch Draft
**Endpoint:** `GET /api/portecv/draft/:studentId`

**Headers:**
```
x-user-role: "student"
x-user-id: <user_id>
```

**Response:** Returns saved draft payload

### Fetch Published
**Endpoint:** `GET /api/portecv/:id`

**Headers:**
```
x-user-role: "student" | "recruiter" | "school"
x-user-id: <user_id>
```

**Response:** Full PorteCV (access control enforced by backend)

---

## Autosave Behavior

- **Trigger:** On every step change (step navigation via sidebar or bottom buttons)
- **Debounce:** 300ms delay to avoid excessive API calls
- **Endpoint:** `PUT /api/portecv/draft` with current form state
- **Silent:** Autosave failures logged to console; no UI alert

---

## Validation & Future Enhancements

### Current
- Form state managed by `react-hook-form` (mode: 'onChange')
- Basic HTML5 input validation (email, tel, number types)

### Planned
- Zod schema validation per step (required fields, string lengths, patterns)
- Character counters (e.g., professional tagline max 120 chars)
- Field-level error messages with inline display
- Success checkmarks when fields complete per step
- File upload UI (Cloudinary integration for CV, certifications, etc.)
- CEFR level dropdowns for languages
- Multi-entry support for experiences and education (edit/delete buttons)
- Live theme preview (CSS class switching based on selected theme)

---

## Accessibility & Responsive Design

- **Keyboard navigation:** Tab through form fields, navigate steps via arrow keys (future)
- **Screen readers:** Semantic HTML, ARIA labels on sections
- **Mobile:** Sidebar collapses on small screens (tablet/phone); form goes full-width
- **Dark mode:** Future support via theme system

---

## Future Phases

### Phase 2 (In Progress)
- [ ] File uploads (CV, cover letter, certifications) via Cloudinary
- [ ] Multi-entry experiences/education with edit/delete
- [ ] Theme preview switcher (real-time CSS application)
- [ ] Character counters and field-level validation

### Phase 3
- [ ] Assessment & skill verification (by school/recruiter)
- [ ] Certification workflow (school certifies portfolio sections)
- [ ] Portfolio sharing via QR code or short link
- [ ] Email notifications on profile completeness & recruiter interest

### Phase 4
- [ ] AI-assisted profile suggestions (auto-complete fields, optimize description)
- [ ] Portfolio versioning (drafts, revisions, snapshots)
- [ ] Advanced analytics (profile views, download counts, recruiter engagement)
- [ ] Integration with job matching engine (recommend jobs based on profile)

---

## Testing Checklist

- [ ] All 9 steps render correctly
- [ ] Sidebar navigation works (click step → jump to step)
- [ ] Back/Next buttons navigate between steps
- [ ] Form state persists across step changes
- [ ] Autosave triggers on step change
- [ ] Live preview updates in real-time
- [ ] Live preview expandable sections collapse/expand
- [ ] Publish button only appears on final step
- [ ] Publish confirmation dialog appears
- [ ] Published PorteCV redirects to preview page
- [ ] Mobile responsive (tablet/phone, sidebar hides or collapses)
- [ ] Accessibility: Tab order, screen reader labels

---

## File Locations

- **Wizard Component:** `src/pages/student/PortecvCreate.tsx`
- **Live Preview Component:** `src/components/PortecvLivePreview.tsx`
- **Backend Routes:** `/server/routes/portecv.js`
- **API Base:** `http://localhost:4000/api/portecv*`

---

## Support & Contact

For issues or feature requests, refer to the main ARCHITECTURE.md document or contact the development team.
