# CODEVERSE – The World of Programming

> **ENTER THE WORLD. MASTER THE CODE.**

CODEVERSE is a full-stack, 16-bit Retro Pixel-RPG programming education platform where learners explore **18 Programming Worlds**, conquer interactive **Split-Screen Quest Lessons**, run code in a **Sandboxed Multi-Language IDE**, battle **RPG Quiz Cards**, earn **XP, 8 Player Ranks, Streaks & Badges**, and learn with **Bit**, an optional AI programming tutor.

---

## Key Features

- **16-Bit Retro Pixel-RPG UI:** Custom `Pixelify Sans` & `Silkscreen` typography, pixel-bevel `.pixel-panel` frames, 16×16 pixel-art **Bit** mascot sprites, and an interactive RPG Overworld Map.
- **18 Programming Worlds:** Categorized across Beginner Programming, Web Development, Advanced Programming, Database Programming, and Data Science & Scientific Computing.
- **Complete 15-Stage Flagship C World:** Introduction to C, Variables, Operators, Conditionals, Loops, Functions, Recursion, Arrays, Strings, Pointers, Structs & Unions, Dynamic Memory, File Handling, Advanced Concepts, and Final Boss Challenge.
- **Split-Screen Learning Environment (LE) + Full Study View:** Tabbed mission brief, animated step-by-step walkthrough player (subtitles + transcript + speed control), Monaco Editor, custom `stdin`, live HTML/CSS/JS preview `<iframe>`, and instant **Expected Output** verification.
- **Guided Projects, Builds Studio & Community Hub:** Filterable portfolio projects (`/projects`), saveable multi-language code builds (`/builds`), community showcase & `#30NitesOfCode` streak tracker (`/community`), and adventure tiers (`/pricing`).
- **RPG Battle Quizzes & Cutscenes:** `MCQ`, `Predict the Output`, `Find the Error`, `Complete the Code`, `Syntax`, and `Logic` cards with server-side grading, Boss HP bar, and animated Stage Cleared Cutscenes.
- **Gamification & Leaderboards:** Server-persisted XP transactions, 8 progressive ranks (*Beginner* → *Legendary Engineer*), streaks, 7 achievement badges, and Global / Weekly / Course / Friends leaderboards.
- **Admin Studio:** Role-protected CMS for publishing worlds, adding modules/lessons, and monitoring student analytics.

---

## Quick Start (Local Development)

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
Runs on `http://localhost:4000` and automatically initializes & seeds SQLite (`server/data/codeverse.db`).

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Run Automated Tests & Production Builds
```bash
cd server && npm test && npm run build
cd ../client && npm run build
```

---

## Demo Accounts
- **Student Explorer:** `explorer@codeverse.dev` / `Explorer123!`
- **Admin / Instructor:** `admin@codeverse.dev` / `Admin123!`

---

## Documentation Index
- [Architecture Overview](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)
- [Sandboxed Code Runner](docs/CODE_RUNNER.md)
- [18-World Curriculum](docs/CURRICULUM.md)
- [Gamification Engine](docs/GAMIFICATION.md)
- [Security & RLS](docs/SECURITY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Backend Guide](server/README.md) & [Frontend Guide](client/README.md)
- [Changelog](CHANGELOG.md)
