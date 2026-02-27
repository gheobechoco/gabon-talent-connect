# PorteCV-Portail — Architecture Mapping (Spec → Repo)

Summary
- Project: PorteCV-Portail (adapted to existing React + Vite codebase)
- Frontend stack detected: React 18, Vite, React Router, React Query, TailwindCSS
- Backend (recommended): Node.js + Express (create `/server` for stubs)

Key findings
- Repository is React-based (not Vue). Main entry: `src/main.tsx`, root component: `src/App.tsx`.
- `src/contexts/AuthContext.tsx` exists — good place to implement JWT storage and role metadata.
- Routes are defined in `src/App.tsx` using `react-router-dom`.

How the JSON spec maps to the repo

- Single Interface / Multi Context
  - Keep single React app; use route-level role detection and conditional rendering inside `Dashboard` and other pages.
  - Add a small `RoleRouter` or extend `src/pages/Dashboard.tsx` to dispatch to `StudentDashboard`, `RecruiterDashboard`, `SchoolDashboard`.

- Authentication (JWT with role metadata)
  - Use `src/contexts/AuthContext.tsx` to store JWT and parsed metadata (localStorage keys: `auth_token`, `user_role`).
  - Provide `login`, `logout`, `refreshToken` methods in context.
  - Protect routes using a route guard wrapper component `RequireAuth` and `RequireRole` HOCs (or components).

- Routing (dynamic role-based)
  - `/welcome` — create `src/pages/Welcome.tsx` (role choice UI with redirects to `/register/*`).
  - `/register/student`, `/register/recruiter`, `/register/school` — create pages under `src/pages/` and wire to router.
  - `/dashboard` — route present in `src/App.tsx`. Replace `Dashboard` with a wrapper that redirects to role-specific dashboards based on `user.role`.
  - Student pages: `/student/portecv/create`, `/student/portecv/edit`, `/student/certifications/*` — create under `src/pages/student/`.
  - Recruiter pages: `/recruiter/*` and `/cvtheque` already partially present (`src/pages/recruiter/CVTheque.tsx`).
  - School pages: `/school/*` already present in parts (`SchoolStudents`, `StudentImport`, `SchoolCertifications`).

- Data isolation / Middleware
  - Backend role-based filter: implement `roleBasedFilter` middleware (example in spec) in `/server/middleware/roleBasedFilter.js`.
  - Frontend: include route meta or wrapper components that enforce allowed roles and redirect appropriately.

Files to create / modify (priority)
- Create `src/pages/Welcome.tsx` (role selection UI)
- Create `src/pages/register/RegisterStudent.tsx`, `RegisterRecruiter.tsx`, `RegisterSchool.tsx`
- Create `src/pages/student/PortecvCreate.tsx` (wizard), `PortecvEdit.tsx`, `PortecvPreview.tsx`
- Create `src/components/auth/RequireAuth.tsx` and `RequireRole.tsx` route wrappers
- Update `src/contexts/AuthContext.tsx` to persist JWT + role metadata and expose helpers
- Update `src/pages/Dashboard.tsx` to load role-specific components from `components/` or `pages/*`

Backend stubs (recommended)
- Add folder `/server` with:
  - `index.js` (Express app)
  - `routes/auth.js` (login/register endpoints)
  - `middleware/roleBasedFilter.js` (scopes queries based on `req.user`)
  - `README.md` with run instructions: `cd server; npm install; npm run dev`

API endpoints (start with these for Phase 1)
- POST `/api/auth/register` — accept role, create entity, return JWT with metadata
- POST `/api/auth/login` — returns JWT
- GET `/api/students` — scoped by `roleBasedFilter`
- GET `/api/students/:id/portecv` — permission checks
- GET `/api/jobs`, POST `/api/jobs` (recruiter)

Security / Storage
- Store JWT in `localStorage` using key `auth_token` and mirrored `user_role` for quick checks.
- Use `AuthContext` to decode and validate token expiry (refresh strategy TBD).
- Use `bcrypt` on backend for password hashing and HS256 for JWT signing.

Phase-1 MVP mapping
- Auth multi-role functional: implement register/login endpoints + `AuthContext` + route guards
- Creation Portecv student: create wizard pages under `src/pages/student/`
- Dashboard contextuel par rôle: update `src/pages/Dashboard.tsx` to dispatch
- CVthèque basique: `src/pages/recruiter/CVTheque.tsx` already exists — connect to API

Next steps (I'm starting now)
1. Create `ARCHITECTURE.md` (this file) — done.
2. Scaffold role-based route wrappers and placeholder pages for `/welcome` and `/register/*`.
3. Add backend server stub and `roleBasedFilter` middleware.

If you confirm, I'll scaffold the route wrappers and placeholder pages in `src/pages/` and update `src/App.tsx` routing to include the new routes.

--
Generated on 2026-01-02 by Copilot (assistant).
