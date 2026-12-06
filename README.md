# CODEVERSE – The World of Programming

**ENTER THE WORLD. MASTER THE CODE.**

CODEVERSE is a gamified, cartoon-inspired programming education platform featuring 18 Programming Worlds, a complete 15-module flagship **C World** course, an interactive Monaco code editor with sandboxed execution, animated concept walkthroughs, server-validated quizzes, XP/levels/streaks/badges, leaderboards, an Admin Studio, and **Bit**, an optional AI programming tutor.

## Quick Start (Local Development)

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
The Express API runs on `http://localhost:4000` and automatically initializes & seeds the SQLite database (`server/data/codeverse.db`) on first boot.

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Run Automated Tests
```bash
cd server
npm test
```

### 4. Free Sandbox Arena
Open `http://localhost:5173/playground` to test C, JavaScript, Python, and C++ with custom `stdin` and execution timing. See [docs/CODE_RUNNER.md](docs/CODE_RUNNER.md) for architecture details.

## Demo Accounts
- **Student Explorer:** `explorer@codeverse.dev` / `Explorer123!`
- **Admin / Instructor:** `admin@codeverse.dev` / `Admin123!`

## Optional Environment Configuration (`server/.env`)
- `GEMINI_API_KEY`: Enables live Gemini AI responses in Bit AI Tutor (falls back to a smart lesson-aware Socratic tutor when unset).
- `PISTON_API_URL`: Enables remote container compilation for C/C++/Python (falls back to isolated Node `vm` for JS and a safe educational C simulator without executing untrusted binaries on the app server).
- `SUPABASE_URL` / `SUPABASE_ANON_KEY`: Enables Google OAuth login; `server/src/db/schema.sql` contains the full PostgreSQL/Supabase schema.
