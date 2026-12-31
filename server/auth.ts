import crypto from 'node:crypto';
import { NextFunction, Request, Response, Router } from 'express';
import { db } from './db.ts';

const AUTH_SECRET =
  process.env.AUTH_SECRET?.trim() ||
  crypto.createHash('sha256').update(process.cwd() + '_medhixa_dev_secret').digest('hex');

const COOKIE_NAME = 'medhixa_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  status: 'active' | 'suspended';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  return Buffer.from(input.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64').toString('utf8');
}

export function signSessionToken(user: AuthenticatedUser): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const payload = base64UrlEncode(JSON.stringify({ sub: user.id, email: user.email, name: user.name, exp }));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${payload}`).digest()
  );
  return `${header}.${payload}.${signature}`;
}

export function verifySessionToken(token: string): AuthenticatedUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', AUTH_SECRET).update(`${header}.${payload}`).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload)) as {
      sub?: string;
      email?: string;
      name?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.email || !decoded.exp) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name || 'Student',
      role: 'student',
      status: 'active',
    };
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

export function extractSessionUser(req: Request): AuthenticatedUser | null {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const row = db.prepare('SELECT id, email, name, role, status FROM users WHERE id = ?').get(parsed.id) as
    | { id: string; email: string; name: string; role: string; status: string }
    | undefined;
  if (!row || row.status === 'suspended') return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'student',
    status: row.status === 'suspended' ? 'suspended' : 'active',
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = extractSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required. Please sign in.' });
    return;
  }
  req.user = user;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = extractSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Administrator access required.' });
    return;
  }
  req.user = user;
  next();
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const user = extractSessionUser(req);
  if (user) req.user = user;
  next();
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TOKEN_TTL_SECONDS * 1000,
    path: '/',
  });
}

function getProfileForUser(userId: string) {
  const user = db.prepare('SELECT id, email, name, role, status, created_at FROM users WHERE id = ?').get(userId) as
    | { id: string; email: string; name: string; role: string; status: string; created_at: string }
    | undefined;
  if (!user) return null;

  let profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId) as
    | {
        user_id: string;
        avatar_url: string;
        academic_level: string;
        preferred_language: string;
        subjects_json: string;
        learning_goals: string;
        daily_goal_minutes: number;
      }
    | undefined;

  if (!profile) {
    db.prepare('INSERT INTO student_profiles (user_id) VALUES (?)').run(userId);
    profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId) as typeof profile;
  }

  let subjects: string[] = ['Computer Science'];
  try {
    subjects = JSON.parse(profile!.subjects_json);
  } catch {
    subjects = ['Computer Science'];
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role === 'admin' ? 'admin' : 'student',
    status: user.status === 'suspended' ? 'suspended' : 'active',
    createdAt: user.created_at,
    avatarUrl: profile!.avatar_url || '',
    academicLevel: profile!.academic_level,
    preferredLanguage: profile!.preferred_language,
    subjects,
    learningGoals: profile!.learning_goals,
    dailyGoalMinutes: profile!.daily_goal_minutes,
  };
}

export const authRouter = Router();

authRouter.post('/register', (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const name = String(req.body?.name || '').trim();
    const academicLevel = String(req.body?.academicLevel || 'Undergraduate').trim();
    const preferredLanguage = String(req.body?.preferredLanguage || 'English').trim();

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'WEAK_PASSWORD', message: 'Password must be at least 6 characters.' });
    }
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'INVALID_NAME', message: 'Please provide your full name.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'EMAIL_EXISTS', message: 'An account with this email already exists.' });
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);

    db.prepare('INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)').run(
      userId,
      email,
      passwordHash,
      name
    );
    db.prepare(
      'INSERT INTO student_profiles (user_id, academic_level, preferred_language) VALUES (?, ?, ?)'
    ).run(userId, academicLevel, preferredLanguage);

    db.prepare('INSERT INTO notifications (id, user_id, title, detail) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      userId,
      'Welcome to MEDHIXA',
      'Your personal learning workspace is ready. Start exploring concepts or join a study group.'
    );

    const token = signSessionToken({ id: userId, email, name, role: 'student', status: 'active' });
    setSessionCookie(res, token);

    return res.status(201).json({ user: getProfileForUser(userId) });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'REGISTER_FAILED', message: 'Failed to create account.' });
  }
});

authRouter.post('/login', (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'MISSING_CREDENTIALS', message: 'Email and password are required.' });
    }

    const user = db
      .prepare('SELECT id, email, name, role, status, password_hash FROM users WHERE email = ?')
      .get(email) as { id: string; email: string; name: string; role: string; status: string; password_hash: string } | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'ACCOUNT_SUSPENDED', message: 'Your account has been suspended by an administrator.' });
    }

    const token = signSessionToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'admin' ? 'admin' : 'student',
      status: 'active',
    });
    setSessionCookie(res, token);

    return res.json({ user: getProfileForUser(user.id) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'LOGIN_FAILED', message: 'Failed to sign in.' });
  }
});

authRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  return res.json({ ok: true });
});

authRouter.get('/me', (req: Request, res: Response) => {
  const user = extractSessionUser(req);
  if (!user) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Not signed in.' });
  }
  return res.json({ user: getProfileForUser(user.id) });
});

authRouter.put('/profile', requireAuth, (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined;
    const avatarUrl = typeof req.body?.avatarUrl === 'string' ? req.body.avatarUrl.trim() : undefined;
    const academicLevel = typeof req.body?.academicLevel === 'string' ? req.body.academicLevel.trim() : undefined;
    const preferredLanguage =
      typeof req.body?.preferredLanguage === 'string' ? req.body.preferredLanguage.trim() : undefined;
    const learningGoals = typeof req.body?.learningGoals === 'string' ? req.body.learningGoals.trim() : undefined;
    const dailyGoalMinutes =
      typeof req.body?.dailyGoalMinutes === 'number' && req.body.dailyGoalMinutes > 0
        ? Math.min(480, Math.round(req.body.dailyGoalMinutes))
        : undefined;
    const subjects = Array.isArray(req.body?.subjects)
      ? req.body.subjects.filter((s: unknown) => typeof s === 'string').slice(0, 12)
      : undefined;

    if (name && name.length >= 2) {
      db.prepare("UPDATE users SET name = ?, updated_at = datetime('now') WHERE id = ?").run(name, userId);
    }

    const current = getProfileForUser(userId);
    if (!current) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Profile not found.' });
    }

    db.prepare(
      `UPDATE student_profiles SET
        avatar_url = ?,
        academic_level = ?,
        preferred_language = ?,
        subjects_json = ?,
        learning_goals = ?,
        daily_goal_minutes = ?,
        updated_at = datetime('now')
      WHERE user_id = ?`
    ).run(
      avatarUrl ?? current.avatarUrl,
      academicLevel ?? current.academicLevel,
      preferredLanguage ?? current.preferredLanguage,
      JSON.stringify(subjects ?? current.subjects),
      learningGoals ?? current.learningGoals,
      dailyGoalMinutes ?? current.dailyGoalMinutes,
      userId
    );

    return res.json({ user: getProfileForUser(userId) });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ error: 'PROFILE_UPDATE_FAILED', message: 'Failed to update profile.' });
  }
});
