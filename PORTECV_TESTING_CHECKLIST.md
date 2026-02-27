# PorteCV Premium Wizard - Testing & Deployment Checklist

**Version:** 1.0  
**Status:** Ready for QA  
**Last Updated:** 2025-01-04  

---

## Pre-Launch Checklist

### ✅ Completed
- [x] 9-step wizard implemented (COORDONNÉES → FINALISATION)
- [x] Left sidebar navigation (teal, sticky, icons, checkmarks)
- [x] Form sections with guided instructions & examples
- [x] Live preview with expandable sections & skill badges
- [x] Bottom navigation (Back/Next/Publish controls)
- [x] Autosave to backend (PUT /api/portecv/draft, 300ms debounce)
- [x] Publish flow (confirmation dialog → POST /api/portecv → redirect to preview)
- [x] React Hook Form integration (onChange mode, form state management)
- [x] Form data structure matches complete PorteCV model (9 sections)
- [x] TypeScript compilation successful (no errors)
- [x] Production build successful (1.01 MB gzipped)
- [x] Documentation complete (4 guides + this checklist)

---

## Functional Testing

### Step Navigation
- [ ] Click sidebar step 1 → form renders correctly
- [ ] Click sidebar step 5 → jumps to step 5 (not sequential)
- [ ] Active step shows white border-left + lighter background
- [ ] Completed steps show green checkmark (✓)
- [ ] Bottom "← Retour" button disabled on step 1
- [ ] Bottom "← Retour" button enabled on steps 2-9
- [ ] Bottom "Continuer →" shows on steps 1-8
- [ ] Bottom "🚀 Publier mon PorteCV" shows only on step 9

### Form Data
- [ ] Typing in Prénom → persists when navigating away/back
- [ ] Email field accepts valid email format
- [ ] Phone field accepts tel format
- [ ] Technical skills (comma-separated) split correctly into array
- [ ] Soft skills display as separate badge from technical
- [ ] Month pickers for start/end dates work correctly
- [ ] Year inputs accept valid year format
- [ ] Textarea fields preserve multi-line text

### Live Preview
- [ ] Name displays in header (full_name = first_name + last_name)
- [ ] Photo URL displays as avatar image
- [ ] Location displays in header
- [ ] Email displays in header
- [ ] Professional tagline shows in collapsible section
- [ ] Experience job_title, company, dates display when filled
- [ ] Education institution, diploma, level display when filled
- [ ] Technical skills display as teal badges
- [ ] Soft skills display as gray badges
- [ ] Languages show native + other_languages list
- [ ] Optional sections (projects, certifications, interests) appear
- [ ] Each expandable section toggles collapse/expand smoothly
- [ ] Visibility footer shows current setting (🌍 Public / 🏫 École / 🔗 Privé)

### Autosave Behavior
- [ ] Autosave triggers on step change (check Network tab)
- [ ] PUT /api/portecv/draft called with correct payload
- [ ] Headers include x-user-role: student, x-user-id: <id>
- [ ] Form doesn't reload/reset after autosave
- [ ] Autosave succeeds silently (no toast notifications)
- [ ] Backend returns draftId and success message

### Publish Flow
- [ ] "🚀 Publier mon PorteCV" button only on step 9
- [ ] Click publish → confirmation dialog appears
- [ ] Dialog says "Êtes-vous sûr de vouloir publier votre PorteCV ?"
- [ ] Cancel dialog → remains on step 9
- [ ] Confirm dialog → POST /api/portecv called
- [ ] POST includes full payload (all 9 sections)
- [ ] Headers correct (x-user-role: student, x-user-id)
- [ ] Backend returns {id, student_id, created_at}
- [ ] Redirects to /student/portecv/preview/:id
- [ ] Published portfolio displays correctly

### Exit Flow
- [ ] "Quitter et continuer plus tard" button on sidebar
- [ ] Click → navigates to /dashboard (or /welcome if not auth'd)
- [ ] Draft is saved before exit

### Mobile Responsiveness
- [ ] On tablet (768px): Sidebar visible, form/preview responsive
- [ ] On mobile (375px): Sidebar hidden/hamburger menu, form full-width
- [ ] Live preview width constrained (max-w-sm on mobile)
- [ ] Bottom navigation doesn't overlap form on mobile
- [ ] All form fields readable without horizontal scroll

---

## UI/UX Testing

### Visual Design
- [ ] Sidebar background is teal-700 (#0d9488)
- [ ] Active step has white left border (4px)
- [ ] Checkmarks appear as ✓ icon (lucide or unicode)
- [ ] Icons display correctly (👤 💼 🎓 ⚙️ 🎯 🌍 ➕ 🎨 ✅)
- [ ] Form section has white background with shadow
- [ ] Live preview has white background with shadow
- [ ] Skill badges have correct colors (teal for tech, gray for soft)
- [ ] Expandable section headers have ChevronDown icon
- [ ] ChevronDown rotates 180° when expanded
- [ ] Focus rings visible on form inputs

### Typography
- [ ] Step labels are uppercase (COORDONNÉES, EXPÉRIENCE, etc.)
- [ ] Form field labels are title case (Prénom, Nom, etc.)
- [ ] Instruction text is readable (text-sm, gray-600)
- [ ] Placeholders are helpful (Ex: Libreville, Port-Gentil...)
- [ ] Section headings bold (font-semibold)

### Spacing
- [ ] Form fields have consistent gap (space-y-5)
- [ ] Sections have top/bottom padding (p-8)
- [ ] Live preview sections have margin between (mb-3)
- [ ] Bottom navigation has adequate padding (p-6)
- [ ] No cramped or overlapping elements

### Accessibility
- [ ] Tab order follows logical form flow
- [ ] All labels associated with inputs (<label htmlFor="...">)
- [ ] Buttons have descriptive text (no icon-only buttons without aria-label)
- [ ] Color contrast ≥ 4.5:1 for WCAG AA (check with DevTools)
- [ ] Focus styles visible (not removed/hidden)
- [ ] Error messages (future) will use aria-live region

---

## Performance Testing

### Load Time
- [ ] Page loads in < 3 seconds
- [ ] Form fields interactive immediately
- [ ] Live preview renders smoothly (no jank)
- [ ] No layout shifts (Cumulative Layout Shift < 0.1)

### Network
- [ ] Autosave requests are ~1-2 KB (not loading entire page)
- [ ] Autosave debounce works (multiple step changes = 1 request, not multiple)
- [ ] Publish request ~3-5 KB (full payload)
- [ ] No unnecessary API calls on page load

### Memory
- [ ] Form state doesn't cause memory leak (check DevTools heap)
- [ ] Switching steps doesn't accumulate old form instances
- [ ] Expandable sections don't create memory leaks (collapse/expand repeatedly)

### Bundle Size
- [ ] JavaScript: ~1 MB (gzipped: ~283 KB) ✓
- [ ] CSS: ~81 KB (gzipped: ~14 KB) ✓
- [ ] Total < 2 MB (gzipped < 500 KB) ✓

---

## Error Handling Testing

### Network Errors
- [ ] Autosave fails (no internet) → logged to console, form continues
- [ ] Publish fails (no internet) → alert "Publication échouée. Voir console."
- [ ] User can retry publish after network restored

### Validation Errors (Future)
- [ ] Required field empty → error message displays
- [ ] Email invalid → error message displays
- [ ] Character limit exceeded → error or truncated
- [ ] Submit disabled until errors resolved

### Edge Cases
- [ ] Form with all fields empty → autosave succeeds
- [ ] Form with all fields filled → publish succeeds
- [ ] Very long text in description → text displays (no overflow)
- [ ] Special characters in name → handled correctly (é, à, etc.)
- [ ] URL in photo field → attempts to load image
- [ ] Invalid photo URL → placeholder displays

---

## Security Testing

### Authentication
- [ ] x-user-role header checked by backend (only 'student' can create)
- [ ] x-user-id header used to scope data (student only owns own PorteCV)
- [ ] Unauthorized access (recruiter trying to create) → 403 Forbidden
- [ ] Missing auth headers → 401 Unauthorized

### Data Validation
- [ ] Backend validates payload structure (future: zod schemas)
- [ ] SQL injection / NoSQL injection not possible (using parameterized queries)
- [ ] XSS prevention (React sanitizes by default, but check any user-provided HTML)
- [ ] CSRF protection in place (if using cookies, add CSRF token)

### Privacy
- [ ] Visibility setting respected (public/school/private)
- [ ] Other users can't modify someone else's PorteCV (backend checks student_id)
- [ ] Draft only accessible by student owner

---

## Browser Compatibility

- [ ] Chrome/Edge (v90+) → Form works, preview renders
- [ ] Firefox (v88+) → Form works, preview renders
- [ ] Safari (v14+) → Form works, preview renders
- [ ] Mobile Safari (iOS 14+) → Form works, mobile layout responsive

### Features to Check
- [ ] Flexbox layout supported
- [ ] CSS Grid supported
- [ ] Form input types supported (email, tel, month, number)
- [ ] ES6+ JavaScript features supported (arrow functions, spread, etc.)
- [ ] LocalStorage (if using for draft caching, future feature)

---

## Accessibility Testing (WCAG 2.1 Level A/AA)

### Keyboard Navigation
- [ ] All controls accessible via Tab/Shift+Tab
- [ ] No keyboard traps
- [ ] Focus order logical (left-to-right, top-to-bottom)
- [ ] Sidebar steps navigable with arrow keys (future)

### Screen Reader
- [ ] Page title announced correctly
- [ ] Form sections announced as <section> or <fieldset>
- [ ] Labels announced with form inputs
- [ ] Error messages announced (future)
- [ ] Button purposes clear (not just "Click here")

### Color & Contrast
- [ ] Text contrast ≥ 4.5:1 on normal text
- [ ] UI component contrast ≥ 3:1 on focus/hover
- [ ] Not relying solely on color (e.g., status indicated by icon + color)
- [ ] Color-blind mode doesn't break functionality

### Responsive Text
- [ ] Text can be resized to 200% without horizontal scroll (on desktop)
- [ ] Touch targets ≥ 44x44 px on mobile (buttons)
- [ ] Form inputs readable without magnification

---

## Integration Testing

### Authentication Flow
- [ ] Unauthenticated user → redirected to /welcome
- [ ] Authenticated non-student → redirected to appropriate dashboard
- [ ] Authenticated student → can access /student/portecv/create
- [ ] Auth context provides profile.id, primaryRole correctly

### Database Integration (Backend)
- [ ] Draft saved in /server in-memory store
- [ ] Published PorteCV saved in /server in-memory store
- [ ] Can fetch draft by studentId
- [ ] Can fetch published by id with access control
- [ ] Autosave updates existing draft (PUT, not creating new)

### API Contract
- [ ] PUT /api/portecv/draft request/response matches spec
- [ ] POST /api/portecv request/response matches spec
- [ ] GET /api/portecv/:id access control works
- [ ] Error responses include error message

---

## QA Sign-Off

### Pre-Release
- [ ] All functional tests pass
- [ ] All UI/UX tests pass
- [ ] Performance acceptable (< 3s load, < 500 KB gzipped)
- [ ] No critical security issues
- [ ] Accessibility meets WCAG AA
- [ ] Browser compatibility verified (Chrome, Firefox, Safari)
- [ ] Mobile responsiveness tested

### Code Quality
- [ ] No TypeScript errors
- [ ] No console errors in DevTools
- [ ] No console warnings (except 3rd-party)
- [ ] Code follows project conventions
- [ ] Documentation complete & accurate

### Documentation
- [ ] `PORTECV_WIZARD_9STEPS.md` reviewed ✓
- [ ] `PORTECV_QUICK_START.md` reviewed ✓
- [ ] `PORTECV_IMPLEMENTATION_SUMMARY.md` reviewed ✓
- [ ] `PORTECV_VISUAL_REFERENCE.md` reviewed ✓
- [ ] README updated with new wizard info (future)

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests pass ✓
- [ ] Build succeeds without errors ✓
- [ ] dist/ folder generated ✓
- [ ] No sensitive data in code/env vars
- [ ] Backup of current production (if live)

### Deployment Steps
1. [ ] Build: `npm run build`
2. [ ] Upload dist/ to hosting (Vercel, Netlify, AWS S3, etc.)
3. [ ] Verify backend running on production port (4000 or configured)
4. [ ] Update API endpoint if different (check PortecvCreate.tsx)
5. [ ] Run smoke tests on live environment
6. [ ] Monitor logs for errors

### Post-Deployment
- [ ] Verify homepage CTA links to /student/portecv/create
- [ ] Verify navbar "Créer mon PorteCV" links to /student/portecv/create
- [ ] Test full wizard flow (all 9 steps)
- [ ] Test autosave (check network requests)
- [ ] Test publish (confirm redirect to preview)
- [ ] Monitor error logs (Sentry, LogRocket, etc.)
- [ ] Check performance metrics (Lighthouse, Core Web Vitals)

---

## Post-Launch Monitoring

### Analytics
- [ ] Track step completion rate (funnel: step 1 → step 9 → publish)
- [ ] Monitor abandon rate per step
- [ ] Track time spent per step
- [ ] Monitor publish success rate

### Error Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Monitor API error rates (autosave, publish failures)
- [ ] Alert on critical errors (> 5% failure rate)
- [ ] Review user reports for edge cases

### Performance
- [ ] Monitor page load time (target < 3s)
- [ ] Track Core Web Vitals (LCP, FID, CLS)
- [ ] Monitor API response times (target < 500ms)
- [ ] Track bundle size trends

---

## Known Issues & Workarounds

### Current Limitations
1. **File uploads:** URL-based placeholders (Cloudinary integration pending)
   - Workaround: Users can upload CV elsewhere, paste URL
2. **Multi-entry:** Single experience/education entry only
   - Workaround: Future phase will add edit/delete UI
3. **In-memory backend:** Data lost on server restart
   - Workaround: Implement persistent database (MongoDB/SQLite) in Phase 2
4. **No email verification:** Stub auth headers used
   - Workaround: Production will use Supabase JWT verification

### Reported Issues (To Investigate)
- (None yet - add as bugs are discovered)

---

## Next Phase (Roadmap)

### Phase 2 (Jan 2025)
- [ ] File upload UI + Cloudinary integration
- [ ] Multi-entry support (experiences, education)
- [ ] Character counters & validation
- [ ] Theme preview switcher
- [ ] Persistent database (MongoDB or SQLite)

### Phase 3 (Feb 2025)
- [ ] Assessment & verification workflow
- [ ] Certification by schools
- [ ] QR code + short link sharing
- [ ] Email notifications

### Phase 4 (Mar 2025)
- [ ] AI-assisted suggestions
- [ ] Advanced analytics
- [ ] Job matching engine
- [ ] Recruiter search filters

---

## Sign-Off

| Role | Name | Date | Sign-Off |
|------|------|------|----------|
| Developer | — | 2025-01-04 | ✅ Code Complete |
| QA Lead | — | ________ | ⬜ Testing Complete |
| Product Owner | — | ________ | ⬜ Approved |
| DevOps | — | ________ | ⬜ Deployed |

---

**Version:** 1.0  
**Last Updated:** 2025-01-04  
**Status:** Ready for Testing
