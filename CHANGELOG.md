# Changelog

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
