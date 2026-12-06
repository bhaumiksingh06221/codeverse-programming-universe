import { Router } from 'express';
import { z } from 'zod';
import { executeInSandbox } from '../services/sandboxRunner.js';
import { askAiTutor } from '../services/aiTutor.js';

export const toolsRouter = Router();

const testCaseSchema = z.object({
  name: z.string().max(100).optional(),
  stdin: z.string().max(2000).optional(),
  expectedOutput: z.string().max(4000),
});

const runSchema = z.object({
  language: z.string().min(1).max(30),
  code: z.string().min(1).max(15000),
  stdin: z.string().max(2000).optional(),
  expectedOutput: z.string().max(4000).optional(),
  testCases: z.array(testCaseSchema).max(10).optional(),
});

toolsRouter.get('/sandbox/languages', (_req, res) => {
  res.json({
    pistonConfigured: Boolean(process.env.PISTON_API_URL),
    languages: [
      {
        id: 'c',
        label: 'C (GCC)',
        monacoLang: 'cpp',
        starterCode: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CODEVERSE!\\n");\n    return 0;\n}',
      },
      {
        id: 'javascript',
        label: 'JavaScript (Isolated VM)',
        monacoLang: 'javascript',
        starterCode: 'const level = 5;\nconsole.log(`Explorer Level: ${level}`);',
      },
      {
        id: 'python',
        label: 'Python 3',
        monacoLang: 'python',
        starterCode: 'xp = 150\nprint(f"Total XP: {xp}")',
      },
      {
        id: 'cpp',
        label: 'C++',
        monacoLang: 'cpp',
        starterCode: '#include <stdio.h>\n\nint main(void) {\n    printf("C++ Portal Active!\\n");\n    return 0;\n}',
      },
    ],
  });
});

toolsRouter.post('/sandbox/run', async (req, res) => {
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid code execution request', details: parsed.error.flatten() });
    return;
  }

  const result = await executeInSandbox({
    language: parsed.data.language.toLowerCase(),
    code: parsed.data.code,
    stdin: parsed.data.stdin,
    expectedOutput: parsed.data.expectedOutput,
    testCases: parsed.data.testCases,
  });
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
