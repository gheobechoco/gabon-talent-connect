# Project architecture rules
- Derive demo student cards and search suggestions from `src/data/demoProfiles.ts`, the same catalog used by public PorteCVs, to keep portraits and identity consistent.
- Resolve application privileges only from protected role and membership tables; never fall back to editable auth metadata when role lookup fails.
- Apply team schema through migrations with explicit grants and authenticated-only team functions; team role changes must use the administrator-checked function.
