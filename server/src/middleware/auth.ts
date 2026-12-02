import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'codeverse-dev-secret-change-in-production';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  avatar_id: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role, avatar_id: user.avatar_id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    const dbUser = db
      .prepare('SELECT id, username, email, role, avatar_id FROM users WHERE id = ?')
      .get(decoded.id) as AuthUser | undefined;
    if (!dbUser) {
      res.status(401).json({ error: 'User no longer exists' });
      return;
    }
    req.user = dbUser;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const token = header.slice(7);
      const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
      const dbUser = db
        .prepare('SELECT id, username, email, role, avatar_id FROM users WHERE id = ?')
        .get(decoded.id) as AuthUser | undefined;
      if (dbUser) req.user = dbUser;
    } catch {
      // Ignore invalid token on optional routes
    }
  }
  next();
}

export function requireRole(...roles: Array<'student' | 'instructor' | 'admin'>) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this action' });
      return;
    }
    next();
  };
}
