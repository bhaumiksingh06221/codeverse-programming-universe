-- Supabase / PostgreSQL Row Level Security (RLS) Policies
-- Run this after schema.sql when deploying CODEVERSE to Supabase.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile or public profiles
CREATE POLICY "Users read own or public profile" ON users
  FOR SELECT USING (auth.uid()::text = id OR is_public_profile = 1);

CREATE POLICY "Users update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id);

-- Progress, quiz scores, XP, achievements: scoped to owner
CREATE POLICY "Own progress access" ON user_progress
  FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Own quiz scores access" ON quiz_scores
  FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Own xp transactions read" ON xp_transactions
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Own achievements read" ON user_achievements
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Own friendships access" ON friendships
  FOR ALL USING (auth.uid()::text = user_id);
