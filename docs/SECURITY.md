# Security & Row Level Security

- **Password Hashing:** `bcryptjs` (10 salt rounds).
- **Session Auth:** Signed JWT (`7d` expiry) with server-side user lookup on every protected request.
- **Input Validation:** `zod` schemas on auth, quiz submissions, sandbox runs, AI tutor, and admin mutations.
- **HTTP Hardening:** `helmet`, strict CORS origin, and `express-rate-limit` (`400` requests / 15 min per IP on `/api`).
- **Server-Side Quiz Grading:** `answer_options.is_correct` is never sent to the client before submission.
- **Sandboxed Execution:** JavaScript runs inside isolated `node:vm`; C/C++/Python run via safe simulators or remote `PISTON_API_URL` containers—never executing arbitrary native binaries on the app server.
- **Supabase RLS:** Production PostgreSQL policies are provided in `server/src/db/supabase_rls.sql`.
