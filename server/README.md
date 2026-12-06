# CODEVERSE Backend (`server/`)

Node.js + Express 5 + TypeScript REST API with `node:sqlite` (`DatabaseSync`) persistence.

## Scripts
- `npm run dev` — Start hot-reloading development server (`tsx watch src/index.ts`)
- `npm test` — Run all automated unit tests (`tsx --test src/tests/*.test.ts`)
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled production server

## Environment Variables (`server/.env`)
See `.env.example` for `PORT`, `JWT_SECRET`, `CLIENT_ORIGIN`, `PISTON_API_URL`, `GEMINI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`.

## Key Route Groups
- `/api/auth`, `/api/courses`, `/api/quizzes`, `/api/gamification`, `/api/tools`, `/api/community`, `/api/admin`
