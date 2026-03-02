# Portecv Backend Stub

> ⚠️ **SECURITY WARNING**: This is a **DEVELOPMENT-ONLY** stub server. It uses insecure header-based authentication (`x-user-role`, `x-user-id`) that can be trivially spoofed. **DO NOT deploy this to production.** The production application uses Lovable Cloud with proper JWT authentication via Supabase.

> The server will refuse to start if `NODE_ENV=production`.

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
- This server is for **local development only** and is not secure.
- The production app uses Supabase with proper JWT authentication.
- Never expose this server to the public internet.
