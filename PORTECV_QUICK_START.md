# PorteCV Wizard - Quick Start Guide

## Running the Application

### Prerequisites
- Node.js 18+ and npm/bun
- Backend server running on port 4000

### Start Frontend (Vite)
```bash
npm run dev
# or
bun run dev
```

### Start Backend (Express)
```bash
cd /server
npm install
npm start
# or
node index.js
```

Server runs on `http://localhost:4000`

---

## Key Files

| File | Purpose |
|------|---------|
| `src/pages/student/PortecvCreate.tsx` | 9-step wizard form |
| `src/components/PortecvLivePreview.tsx` | Live preview sidebar |
| `/server/routes/portecv.js` | Backend API handlers |
| `/server/index.js` | Express app setup |
| `src/App.tsx` | Route definitions |

---

## Form Structure

### Step Definitions
```typescript
const WIZARD_STEPS = [
  { id: 'coordinates', number: 1, label: 'COORDONNÉES', icon: '👤' },
  { id: 'experience', number: 2, label: 'EXPÉRIENCE', icon: '💼' },
  { id: 'education', number: 3, label: 'FORMATION', icon: '🎓' },
  { id: 'skills', number: 4, label: 'COMPÉTENCES', icon: '⚙️' },
  { id: 'professional_profile', number: 5, label: 'PROFIL PROFESSIONNEL', icon: '🎯' },
  { id: 'languages', number: 6, label: 'LANGUES', icon: '🌍' },
  { id: 'optional_sections', number: 7, label: 'SECTIONS OPTIONNELLES', icon: '➕' },
  { id: 'customization', number: 8, label: 'PERSONNALISATION', icon: '🎨' },
  { id: 'finalization', number: 9, label: 'FINALISATION', icon: '✅' },
];
```

---

## Key Functions

### Navigation
```typescript
const goStep = (stepIndex: number) => {
  if (stepIndex >= 0 && stepIndex < WIZARD_STEPS.length) {
    setCurrentStep(stepIndex);
  }
};

const goNext = () => goStep(currentStep + 1);
const goPrev = () => goStep(currentStep - 1);
```

### Render Step Content
```typescript
const renderStep = () => {
  const step = WIZARD_STEPS[currentStep].id;
  switch (step) {
    case 'coordinates':
      return (/* form fields */);
    case 'experience':
      return (/* form fields */);
    // ... etc
  }
};
```

### Autosave Draft
```typescript
useEffect(() => {
  const saveDraft = async () => {
    await fetch('http://localhost:4000/api/portecv/draft', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': primaryRole,
        'x-user-id': profile?.id
      },
      body: JSON.stringify(payload)
    });
  };

  const t = setTimeout(() => saveDraft(), 300);
  return () => clearTimeout(t);
}, [currentStep, payload, primaryRole, profile]);
```

### Publish PorteCV
```typescript
const onPublish = async () => {
  const confirmed = window.confirm('Êtes-vous sûr de vouloir publier votre PorteCV ?');
  if (!confirmed) return;

  const res = await fetch('http://localhost:4000/api/portecv', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': primaryRole,
      'x-user-id': profile?.id
    },
    body: JSON.stringify(payload)
  });

  const json = await res.json();
  navigate(`/student/portecv/preview/${json.id}`);
};
```

---

## Live Preview Features

### Expandable Sections
```typescript
const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
  personal: true,
  experience: false,
  education: false,
  skills: false,
  languages: false,
  optional: false,
});

const toggleSection = (section: string) => {
  setExpandedSections(prev => ({
    ...prev,
    [section]: !prev[section]
  }));
};
```

### Section Rendering
- **Personal Header:** Name, photo, location, email (always visible)
- **Professional Profile:** Tagline + summary (expandable)
- **Experience:** Job title, company, dates, description (expandable)
- **Education:** Institution, diploma, specialization, dates (expandable)
- **Skills:** Technical + soft skills as badges (expandable)
- **Languages:** Native + other languages (expandable)
- **Optional:** Projects, certifications, interests (expandable)

---

## API Integration

### Test with cURL

**Publish PorteCV:**
```bash
curl -X POST http://localhost:4000/api/portecv \
  -H "Content-Type: application/json" \
  -H "x-user-role: student" \
  -H "x-user-id: 12345" \
  -d '{
    "student_id": "12345",
    "visibility": "public",
    "sections": {
      "personal": {
        "full_name": "Jean Dupont",
        "email": "jean@example.com",
        "phone": "+241234567",
        "location": "Libreville",
        "photo": "https://..."
      },
      "experience": {
        "job_title": "Développeur",
        "company": "Tech Corp",
        "location_work": "Paris",
        "contract_type": "CDI",
        "start_date": "2023-01",
        "end_date": "2024-12",
        "description": "..."
      }
    }
  }'
```

**Save Draft:**
```bash
curl -X PUT http://localhost:4000/api/portecv/draft \
  -H "Content-Type: application/json" \
  -H "x-user-role: student" \
  -H "x-user-id: 12345" \
  -d '{ /* payload */ }'
```

**Fetch Draft:**
```bash
curl http://localhost:4000/api/portecv/draft/12345 \
  -H "x-user-role: student" \
  -H "x-user-id: 12345"
```

**Fetch Published PorteCV:**
```bash
curl http://localhost:4000/api/portecv/[portecv_id] \
  -H "x-user-role: student" \
  -H "x-user-id: 12345"
```

---

## Styling Classes

### TailwindCSS Utilities Used
- **Layout:** `flex`, `grid`, `sticky`, `fixed`, `overflow-y-auto`
- **Spacing:** `gap-`, `p-`, `mb-`, `mt-`
- **Colors:** `bg-teal-600`, `text-white`, `border-gray-200`
- **Typography:** `text-xl`, `font-semibold`, `line-clamp-3`
- **Responsive:** `col-span-2`, `col-span-1`, `max-w-sm`

### Custom Theme Colors
- **Primary:** Teal-700 (sidebar, headers)
- **Accent:** Teal-600 (highlights, badges)
- **Borders:** Gray-200 (section dividers)
- **Text:** Gray-800 (headings), Gray-600 (body), Gray-500 (muted)

---

## Common Tasks

### Add a New Field to a Step
1. Open `src/pages/student/PortecvCreate.tsx`
2. Find the `renderStep()` function → desired `case` block
3. Add input/select/textarea:
   ```tsx
   <div>
     <label className="text-sm font-medium">Field Label</label>
     <input {...register('field_name')} className="border rounded p-2 w-full" />
   </div>
   ```
4. Update payload in `useMemo`:
   ```typescript
   field_name: watched.field_name || '',
   ```

### Modify Live Preview
1. Open `src/components/PortecvLivePreview.tsx`
2. Update `renderStep()` or add new section card
3. Use `expandedSections` state to manage collapse/expand

### Update API Endpoint
1. Open `/server/routes/portecv.js`
2. Modify handler function (e.g., `router.post('/', ...)`)
3. Add validation, transformation, or persistence logic

---

## Debugging

### Frontend
- Open DevTools (F12) → Console
- Check for autosave errors in network tab
- Verify form state via React DevTools

### Backend
- Check `/server` logs for API errors
- Use `console.log()` in route handlers
- Test endpoints with cURL

### Common Issues
- **Autosave fails:** Ensure backend is running on port 4000
- **Form not saving:** Check `x-user-role` and `x-user-id` headers
- **Preview not updating:** Verify `watch()` is capturing all fields
- **Styles missing:** Clear Tailwind cache, restart dev server

---

## Next Steps

1. **File uploads:** Integrate Cloudinary SDK for CV/certifications
2. **Validation:** Add zod schemas for each step
3. **Multi-entry:** Support multiple experiences/education entries
4. **Theme preview:** Real-time CSS class switching
5. **Mobile:** Test responsive layout on devices

---

## Resources

- [React Hook Form Docs](https://react-hook-form.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React Icons](https://lucide.dev/)
- [Express.js](https://expressjs.com/)

---

**Last Updated:** 2025-01-04  
**Version:** 1.0 (Premium 9-Step Wizard)
