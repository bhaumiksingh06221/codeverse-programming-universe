# Testing Guide

## Automated Backend Tests
Run all server test suites using Node's native test runner via `tsx`:
```bash
cd server
npm test
```

## Covered Suites
- `src/tests/sandboxRunner.test.ts` — Isolated JS VM, C loops, Python f-strings, and `expectedOutput` verification.
- `src/tests/cRunnerEdgeCases.test.ts` — `scanf` stdin, float precision, and missing semicolon detection.
- `src/tests/testEvaluator.test.ts` — Output normalization and multi-testcase evaluation.
- `src/tests/gamification.test.ts` — 8-rank player level progression thresholds.
- `src/tests/cLessonsSeed.test.ts` — Integrity check for all 15 C modules, 18 worlds, and 75 quiz questions.
- `src/tests/communitySeed.test.ts` — Integrity check for guided projects and starter builds.
- `src/tests/buildsValidation.test.ts` — Zod validation tests for `/api/community/builds`.
- `src/tests/projectsFilter.test.ts` — Project filtering and unique slug checks.
- `src/tests/healthContract.test.ts` — Gamification rank threshold boundary tests.
- `src/tests/sandboxLanguages.test.ts` — Multi-language sandbox fallback tests.
- `src/tests/cLessonsObjectives.test.ts` — 15-section C lesson completeness tests.
