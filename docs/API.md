# CODEVERSE REST API Reference

Base URL: `http://localhost:4000/api`

## Health
- `GET /health` — Service & SQLite database health check

## Auth (`/api/auth`)
- `POST /register` — Create student account & return JWT
- `POST /login` — Authenticate & update daily streak
- `GET /me` — Current user + computed player level (Bearer JWT)
- `PATCH /profile` — Update `avatar_id` or `is_public_profile`
- `POST /forgot-password` & `POST /reset-password`

## Courses & Lessons (`/api/courses`)
- `GET /` — List all 18 worlds with module counts & completion %
- `GET /:slug` — World details + ordered progression modules
- `GET /lessons/:lessonId` — Full 15-section lesson, animated video, and quiz metadata
- `POST /lessons/:lessonId/complete` — Mark lesson complete, award XP, evaluate badges

## Quizzes (`/api/quizzes`)
- `GET /lesson/:lessonId` — Load quiz & questions (correct answers stripped)
- `POST /:quizId/submit` — Server-side grading, XP award, badge evaluation, and breakdown

## Gamification (`/api/gamification`)
- `GET /dashboard`, `GET /profile`, `GET /leaderboard?type=global|weekly|course|friends`, `POST /friends`

## Sandbox & AI (`/api/tools`)
- `GET /sandbox/languages`, `POST /sandbox/run`, `POST /ai/tutor`

## Community, Projects & Builds (`/api/community`)
- `GET /projects` — Filterable guided project tutorials (`language`, `difficulty`, `search`)
- `GET /builds` — List public community builds and authenticated user builds
- `POST /builds` — Save a new code build (Bearer JWT)
- `POST /builds/:id/like` — Like a community build (Bearer JWT)
- `DELETE /builds/:id` — Delete an owned build (Bearer JWT)

## Admin (`/api/admin`, requires `admin` or `instructor` role)
- `GET /analytics`, `PATCH /courses/:courseId/publish`, `POST /modules`, `POST /lessons`
