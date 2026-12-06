# Database Architecture

- **Local Development:** Uses Node 22+ built-in `node:sqlite` (`DatabaseSync`) with `PRAGMA foreign_keys = ON` and `PRAGMA journal_mode = WAL`.
- **Schema (`server/src/db/schema.sql`):** Relational model covering `users`, `courses`, `modules`, `lessons`, `videos`, `quizzes`, `questions`, `answer_options`, `user_progress`, `quiz_scores`, `xp_transactions`, `achievements`, `user_achievements`, `friendships`, `projects`, and `builds`.
- **Production (Supabase / PostgreSQL):** Execute `server/src/db/schema.sql` followed by `server/src/db/supabase_rls.sql`.
