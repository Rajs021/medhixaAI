import crypto from 'node:crypto';
import { Request, Response, Router } from 'express';
import { hashPassword, requireAdmin } from './auth.ts';
import { db } from './db.ts';

export const adminRouter = Router();

// Secure initial admin setup: only works when no admin exists yet
adminRouter.post('/setup', (req: Request, res: Response) => {
  try {
    const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (existingAdmin) {
      return res.status(403).json({ error: 'ADMIN_EXISTS', message: 'An administrator account already exists.' });
    }

    const configuredKey = process.env.ADMIN_SETUP_KEY?.trim();
    const providedKey = String(req.body?.setupKey || '').trim();
    if (configuredKey && providedKey !== configuredKey) {
      return res.status(403).json({ error: 'INVALID_SETUP_KEY', message: 'Invalid administrator setup key.' });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const name = String(req.body?.name || 'MEDHIXA Administrator').trim();

    if (!email || !email.includes('@') || password.length < 8) {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Valid email and password (min 8 characters) are required.',
      });
    }

    const id = crypto.randomUUID();
    db.prepare("INSERT INTO users (id, email, password_hash, name, role, status) VALUES (?, ?, ?, ?, 'admin', 'active')").run(
      id,
      email,
      hashPassword(password),
      name
    );

    return res.status(201).json({ ok: true, message: 'Initial administrator account created. Please sign in.' });
  } catch (err) {
    console.error('Admin setup error:', err);
    return res.status(500).json({ error: 'SETUP_FAILED', message: 'Failed to create administrator.' });
  }
});

adminRouter.use(requireAdmin);

adminRouter.get('/overview', (_req: Request, res: Response) => {
  const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get() as { c: number }).c;
  const activeStudents = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student' AND status = 'active'").get() as { c: number }
  ).c;
  const suspendedStudents = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student' AND status = 'suspended'").get() as { c: number }
  ).c;
  const totalGroups = (db.prepare('SELECT COUNT(*) as c FROM study_groups').get() as { c: number }).c;
  const totalActivities = (db.prepare('SELECT COUNT(*) as c FROM learning_activities').get() as { c: number }).c;
  const totalQuizzes = (db.prepare('SELECT COUNT(*) as c FROM quiz_attempts').get() as { c: number }).c;

  return res.json({
    stats: {
      totalStudents,
      activeStudents,
      suspendedStudents,
      totalGroups,
      totalActivities,
      totalQuizzes,
    },
    systemHealth: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY?.trim() && process.env.YOUTUBE_API_KEY !== 'YOUR_YOUTUBE_API_KEY'),
      veoConfigured: Boolean(process.env.VEO_API_KEY?.trim() || process.env.GOOGLE_VEO_API_KEY?.trim()),
      database: 'SQLite (connected)',
    },
  });
});

adminRouter.get('/students', (_req: Request, res: Response) => {
  const students = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.status, u.created_at,
        sp.academic_level, sp.preferred_language,
        (SELECT COUNT(*) FROM learning_activities la WHERE la.user_id = u.id) as activity_count,
        (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id) as quiz_count
       FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC`
    )
    .all();
  return res.json({ students });
});

adminRouter.patch('/students/:id/status', (req: Request, res: Response) => {
  const status = req.body?.status === 'suspended' ? 'suspended' : req.body?.status === 'active' ? 'active' : null;
  if (!status) {
    return res.status(400).json({ error: 'INVALID_STATUS', message: 'Status must be active or suspended.' });
  }
  const result = db
    .prepare("UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ? AND role = 'student'")
    .run(status, req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Student not found.' });
  }
  return res.json({ ok: true, status });
});

adminRouter.get('/groups', (_req: Request, res: Response) => {
  const groups = db
    .prepare(
      `SELECT g.*, u.name as creator_name,
        (SELECT COUNT(*) FROM group_memberships gm WHERE gm.group_id = g.id) as member_count,
        (SELECT COUNT(*) FROM group_discussions gd WHERE gd.group_id = g.id) as discussion_count
       FROM study_groups g
       LEFT JOIN users u ON u.id = g.created_by
       ORDER BY g.created_at DESC`
    )
    .all();
  return res.json({ groups });
});

adminRouter.get('/discussions', (_req: Request, res: Response) => {
  const discussions = db
    .prepare(
      `SELECT d.id, d.message, d.topic, d.created_at, u.name as author_name, g.name as group_name
       FROM group_discussions d
       JOIN users u ON u.id = d.user_id
       JOIN study_groups g ON g.id = d.group_id
       ORDER BY d.created_at DESC LIMIT 50`
    )
    .all();
  return res.json({ discussions });
});

adminRouter.delete('/discussions/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM group_discussions WHERE id = ?').run(req.params.id);
  return res.json({ deleted: result.changes > 0 });
});
