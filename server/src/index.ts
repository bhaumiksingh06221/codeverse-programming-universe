import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { initDatabase, db } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { coursesRouter } from './routes/courses.js';
import { quizzesRouter } from './routes/quizzes.js';
import { gamificationRouter } from './routes/gamification.js';
import { adminRouter } from './routes/admin.js';
import { toolsRouter } from './routes/tools.js';
import { communityRouter } from './routes/community.js';

initDatabase();
seedDatabase();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  const row = db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number };
  res.json({
    status: 'ok',
    service: 'CODEVERSE API',
    database: 'connected',
    coursesCount: row.count,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/quizzes', quizzesRouter);
app.use('/api/gamification', gamificationRouter);
app.use('/api/admin', adminRouter);
app.use('/api/tools', toolsRouter);
app.use('/api/community', communityRouter);

app.use('/api', notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`CODEVERSE server listening on http://localhost:${PORT}`);
});
