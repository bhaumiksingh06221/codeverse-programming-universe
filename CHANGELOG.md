# Changelog

## v1.3.0 — Guided Projects, Builds Studio, Community Hub & Live Preview
- Added `projects` and `builds` SQLite tables, seed data, and `/api/community` CRUD/like endpoints.
- Added grouped dropdown menus (`Learn`, `Practice`, `Community`) in `Navbar` and search/sort on `WorldsPage`.
- Added sandboxed live HTML/CSS/JS `<iframe>` preview in `CodePlayground`.
- Added `/projects`, `/builds`, `/community`, and `/pricing` pages with reusable cards and modals.

## v1.2.0 — Bundle Optimization, Error Handling & Documentation Polish
- Added route-level `React.lazy` code splitting and Vite `manualChunks` configuration.
- Added global `ErrorBoundary`, `NotFoundPage`, `LoadingState`, and `ErrorAlert` UI components.
- Completed all 15 sections in `LessonPage` Full Study View.
- Added centralized Express `errorHandler` / `notFoundHandler`, DB-checked `/api/health`, `supabase_rls.sql`, and missing-semicolon detection in `cRunner.ts`.
- Added C simulator edge-case tests, testEvaluator tests, GitHub Actions CI, and comprehensive docs.

## v1.1.0 — Enhanced Multi-Language Code Runner & Sandbox Arena
- Modularized `sandboxRunner` (`jsRunner`, `cRunner`, `pythonRunner`, `pistonRunner`, `testEvaluator`).
- Added `stdin` support, `Check Output` verification, `Ctrl+Enter` shortcut, and `/playground` page.

## v1.0.0 — Initial Release & 16-bit Retro Pixel-RPG UI
- Full-stack CODEVERSE platform with 18 worlds, 15-module C course, Monaco IDE, battle quizzes, gamification, and Admin Studio.
