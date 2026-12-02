# Deployment Guide

- **Frontend (Vercel):** Deploy `client/` with build command `npm run build` and output directory `dist`. Set `VITE_API_URL` to your backend URL.
- **Backend (Render):** Deploy `server/` with build command `npm install && npm run build` and start command `npm start`. Set `JWT_SECRET`, `CLIENT_ORIGIN`, and optional `GEMINI_API_KEY` / `PISTON_API_URL`.
- **Database (Supabase):** Run `server/src/db/schema.sql` in the Supabase SQL Editor.
