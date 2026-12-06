# CODEVERSE Architecture Overview

CODEVERSE separates frontend presentation, backend business logic, and sandboxed code execution:

- **Frontend (`client/`):** React 19, TypeScript, Vite, Tailwind CSS (16-bit Retro Pixel-RPG theme), Framer Motion, Lucide Icons, and Monaco Editor.
- **Backend (`server/`):** Node.js, Express 5, TypeScript, JWT authentication (`bcryptjs`), `zod` validation, `helmet`, and `express-rate-limit`.
- **Database:** Local `node:sqlite` (`DatabaseSync`) with a PostgreSQL/Supabase-compatible schema (`server/src/db/schema.sql`).
- **Sandboxed Execution:** Isolated `node:vm` for JavaScript, safe educational C simulator fallback, and optional `PISTON_API_URL` remote container execution.
- **AI Learning Assistant:** Optional Gemini API integration (`GEMINI_API_KEY`) with a lesson-aware Socratic fallback.

See [docs/API.md](API.md) and [docs/SECURITY.md](SECURITY.md) for endpoint contracts and RLS policies.
