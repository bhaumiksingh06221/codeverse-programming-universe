export interface PlayerLevel {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  progressPercent: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  avatar_id: string;
  total_xp: number;
  streak_days: number;
  is_public_profile?: boolean;
  level: PlayerLevel;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  world_name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  theme_color: string;
  accent_color: string;
  icon_key: string;
  order_index: number;
  is_fully_populated: boolean;
  total_modules?: number;
  total_lessons?: number;
  completed_lessons?: number;
  completion_percent?: number;
  unlocked?: boolean;
}

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon_key: string;
  xp_bonus: number;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  earned?: boolean;
  earned_at?: string | null;
}

export interface LessonData {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  order_index: number;
  xp_reward: number;
  objectives: string[];
  concept_intro: string;
  step_by_step: Array<{ title: string; detail: string }>;
  important_syntax: string;
  code_example: string;
  expected_output: string;
  line_by_line: Array<{ line: string; explanation: string }>;
  deep_dive: string;
  real_world_apps: string[];
  common_mistakes: Array<{ mistake: string; fix: string }>;
  practice_questions: Array<{ question: string; hint: string }>;
  lesson_summary: string;
  completed: boolean;
}

export interface VideoData {
  id: string;
  title: string;
  duration_seconds: number;
  video_url: string | null;
  is_placeholder: boolean;
  animation_steps: Array<{ time: number; title: string; codeLine: number; visualNote: string; memoryBox?: string }>;
  subtitles: Array<{ start: number; end: number; text: string }>;
  transcript: string;
}
