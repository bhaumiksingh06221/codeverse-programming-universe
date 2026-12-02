import { Router } from 'express';
import { z } from 'zod';
import { executeInSandbox } from '../services/sandboxRunner.js';
import { askAiTutor } from '../services/aiTutor.js';

export const toolsRouter = Router();

const runSchema = z.object({
  language: z.string().min(1).max(30),
  code: z.string().min(1).max(15000),
});

toolsRouter.post('/sandbox/run', async (req, res) => {
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid code execution request' });
    return;
  }

  const result = await executeInSandbox(parsed.data.language.toLowerCase(), parsed.data.code);
  res.json(result);
});

const tutorSchema = z.object({
  question: z.string().min(2).max(1000),
  courseTitle: z.string().default('C Programming'),
  lessonTitle: z.string().default('Introduction to C'),
  lessonSummary: z.string().default(''),
  codeSnippet: z.string().max(5000).optional(),
});

toolsRouter.post('/ai/tutor', async (req, res) => {
  const parsed = tutorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid question for Bit.' });
    return;
  }

  const answer = await askAiTutor(parsed.data);
  res.json(answer);
});
