# Portecv Backend Stub

This is a minimal Express stub used during frontend development. It stores Portecv records in memory and exposes two endpoints:

- `POST /api/portecv` — create a new Portecv (expects header `x-user-role: student` and optionally `x-user-id`).
- `GET /api/portecv/:id` — returns the Portecv if access rules allow it.

Run locally:

```powershell
cd server
npm install
npm run dev
```

Notes:
- This is a stub for development and not secure. Replace with a real backend and proper JWT auth for production.
