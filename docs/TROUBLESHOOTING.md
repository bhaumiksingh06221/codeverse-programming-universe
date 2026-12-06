# Troubleshooting Guide

- **`font-pixel` PostCSS error in Vite dev server:** Restart `client` Vite dev server (`npm run dev`) so Tailwind reloads `tailwind.config.js` (also defined explicitly in `client/src/index.css`).
- **Port `4000` or `5173` already in use:** Stop existing Node/Vite processes or set `PORT` in `server/.env`.
- **Database reset:** Delete `server/data/codeverse.db*` and restart `server` to re-run `schema.sql` and `seed.ts`.
- **Google Login disabled:** Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `server/.env`.
- **Live Gemini AI replies:** Set `GEMINI_API_KEY` in `server/.env` (otherwise Bit uses the built-in lesson-aware Socratic fallback).
