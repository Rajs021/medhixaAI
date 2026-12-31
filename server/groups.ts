import crypto from 'node:crypto';
import { Request, Response, Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { requireAuth } from './auth.ts';
import { db } from './db.ts';

export const groupsRouter = Router();
groupsRouter.use(requireAuth);

function generateInviteCode(): string {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

function getMembership(groupId: string, userId: string): { role: string } | undefined {
  return db
    .prepare('SELECT role FROM group_memberships WHERE group_id = ? AND user_id = ?')
    .get(groupId, userId) as { role: string } | undefined;
}

function logGroupActivity(groupId: string, userId: string, activityType: string, summary: string): void {
  db.prepare(
    'INSERT INTO group_activities (id, group_id, user_id, activity_type, summary) VALUES (?, ?, ?, ?, ?)'
  ).run(crypto.randomUUID(), groupId, userId, activityType, summary);
}

groupsRouter.get('/', (req: Request, res: Response) => {
  const rows = db
    .prepare(
      `SELECT g.*, gm.role as my_role,
        (SELECT COUNT(*) FROM group_memberships gm2 WHERE gm2.group_id = g.id) as member_count
       FROM study_groups g
       JOIN group_memberships gm ON gm.group_id = g.id
       WHERE gm.user_id = ?
       ORDER BY g.created_at DESC`
    )
    .all(req.user!.id);

  return res.json({ groups: rows });
});

groupsRouter.post('/', (req: Request, res: Response) => {
  try {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const objectives = String(req.body?.objectives || '').trim();
    const subjects = Array.isArray(req.body?.subjects)
      ? req.body.subjects.filter((s: unknown) => typeof s === 'string')
      : ['General'];

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'INVALID_GROUP_NAME', message: 'Group name must be at least 2 characters.' });
    }

    const groupId = crypto.randomUUID();
    const inviteCode = generateInviteCode();

    db.prepare(
      'INSERT INTO study_groups (id, name, description, subjects_json, objectives, invite_code, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(groupId, name, description, JSON.stringify(subjects), objectives, inviteCode, req.user!.id);

    db.prepare('INSERT INTO group_memberships (id, group_id, user_id, role) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      groupId,
      req.user!.id,
      'owner'
    );

    logGroupActivity(groupId, req.user!.id, 'group_created', `${req.user!.name} created the study group.`);

    return res.status(201).json({ id: groupId, inviteCode });
  } catch (err) {
    console.error('Create group error:', err);
    return res.status(500).json({ error: 'GROUP_CREATE_FAILED', message: 'Failed to create study group.' });
  }
});

groupsRouter.post('/join', (req: Request, res: Response) => {
  try {
    const inviteCode = String(req.body?.inviteCode || '').trim().toUpperCase();
    if (!inviteCode) {
      return res.status(400).json({ error: 'MISSING_CODE', message: 'Invitation code is required.' });
    }

    const group = db.prepare('SELECT id, name FROM study_groups WHERE invite_code = ?').get(inviteCode) as
      | { id: string; name: string }
      | undefined;

    if (!group) {
      return res.status(404).json({ error: 'INVALID_CODE', message: 'No study group found with that invitation code.' });
    }

    const existing = getMembership(group.id, req.user!.id);
    if (existing) {
      return res.json({ id: group.id, name: group.name, alreadyMember: true });
    }

    db.prepare('INSERT INTO group_memberships (id, group_id, user_id, role) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      group.id,
      req.user!.id,
      'member'
    );

    logGroupActivity(group.id, req.user!.id, 'member_joined', `${req.user!.name} joined the group.`);
    return res.json({ id: group.id, name: group.name, alreadyMember: false });
  } catch (err) {
    console.error('Join group error:', err);
    return res.status(500).json({ error: 'GROUP_JOIN_FAILED', message: 'Failed to join study group.' });
  }
});

groupsRouter.post('/:id/leave', (req: Request, res: Response) => {
  const groupId = req.params.id;
  const membership = getMembership(groupId, req.user!.id);
  if (!membership) {
    return res.status(404).json({ error: 'NOT_MEMBER', message: 'You are not a member of this group.' });
  }

  db.prepare('DELETE FROM group_memberships WHERE group_id = ? AND user_id = ?').run(groupId, req.user!.id);
  logGroupActivity(groupId, req.user!.id, 'member_left', `${req.user!.name} left the group.`);

  return res.json({ ok: true });
});

groupsRouter.get('/:id', (req: Request, res: Response) => {
  const groupId = req.params.id;
  const membership = getMembership(groupId, req.user!.id);
  if (!membership) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'You do not have access to this study group.' });
  }

  const group = db.prepare('SELECT * FROM study_groups WHERE id = ?').get(groupId);
  if (!group) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Study group not found.' });
  }

  // Strictly return only public member identity (no private scores, no weak concepts, no private notes)
  const members = db
    .prepare(
      `SELECT u.id, u.name, gm.role, gm.joined_at, sp.academic_level
       FROM group_memberships gm
       JOIN users u ON u.id = gm.user_id
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE gm.group_id = ?
       ORDER BY gm.joined_at ASC`
    )
    .all(groupId);

  const discussions = db
    .prepare(
      `SELECT d.*, u.name as author_name
       FROM group_discussions d
       JOIN users u ON u.id = d.user_id
       WHERE d.group_id = ?
       ORDER BY d.created_at ASC LIMIT 100`
    )
    .all(groupId);

  const notes = db
    .prepare(
      `SELECT n.*, u.name as author_name
       FROM shared_notes n
       JOIN users u ON u.id = n.user_id
       WHERE n.group_id = ?
       ORDER BY n.updated_at DESC`
    )
    .all(groupId);

  const challenges = db
    .prepare(
      `SELECT c.*, u.name as creator_name
       FROM group_challenges c
       JOIN users u ON u.id = c.created_by
       WHERE c.group_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(groupId);

  const activities = db
    .prepare(
      `SELECT a.*, u.name as actor_name
       FROM group_activities a
       JOIN users u ON u.id = a.user_id
       WHERE a.group_id = ?
       ORDER BY a.created_at DESC LIMIT 30`
    )
    .all(groupId);

  return res.json({
    group,
    myRole: membership.role,
    members,
    discussions,
    notes,
    challenges,
    activities,
  });
});

groupsRouter.post('/:id/discussions', (req: Request, res: Response) => {
  const groupId = req.params.id;
  if (!getMembership(groupId, req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const message = String(req.body?.message || '').trim();
  const topic = String(req.body?.topic || '').trim();
  if (!message) {
    return res.status(400).json({ error: 'EMPTY_MESSAGE', message: 'Message cannot be empty.' });
  }

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO group_discussions (id, group_id, user_id, message, topic) VALUES (?, ?, ?, ?, ?)').run(
    id,
    groupId,
    req.user!.id,
    message,
    topic
  );
  logGroupActivity(groupId, req.user!.id, 'discussion_post', `${req.user!.name} posted in group discussion.`);

  return res.status(201).json({ id, ok: true });
});

groupsRouter.post('/:id/notes', (req: Request, res: Response) => {
  const groupId = req.params.id;
  if (!getMembership(groupId, req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const title = String(req.body?.title || '').trim();
  const content = String(req.body?.content || '').trim();
  const topic = String(req.body?.topic || '').trim();
  if (!title || !content) {
    return res.status(400).json({ error: 'INVALID_NOTE', message: 'Title and content are required.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO shared_notes (id, group_id, user_id, title, content, topic) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, groupId, req.user!.id, title, content, topic);
  logGroupActivity(groupId, req.user!.id, 'note_shared', `${req.user!.name} shared a note: "${title}".`);

  return res.status(201).json({ id, ok: true });
});

groupsRouter.delete('/:id/notes/:noteId', (req: Request, res: Response) => {
  const groupId = req.params.id;
  const membership = getMembership(groupId, req.user!.id);
  if (!membership) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const note = db.prepare('SELECT user_id FROM shared_notes WHERE id = ? AND group_id = ?').get(req.params.noteId, groupId) as
    | { user_id: string }
    | undefined;
  if (!note) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Note not found.' });
  }
  if (note.user_id !== req.user!.id && membership.role !== 'owner') {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Only the author or group owner can delete this note.' });
  }

  db.prepare('DELETE FROM shared_notes WHERE id = ?').run(req.params.noteId);
  return res.json({ ok: true });
});

groupsRouter.post('/:id/challenges', (req: Request, res: Response) => {
  const groupId = req.params.id;
  if (!getMembership(groupId, req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const title = String(req.body?.title || '').trim();
  const topic = String(req.body?.topic || '').trim();
  const description = String(req.body?.description || '').trim();
  const dueDate = String(req.body?.dueDate || '').trim();
  if (!title || !topic) {
    return res.status(400).json({ error: 'INVALID_CHALLENGE', message: 'Title and topic are required.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO group_challenges (id, group_id, created_by, title, topic, description, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, groupId, req.user!.id, title, topic, description, dueDate);
  logGroupActivity(groupId, req.user!.id, 'challenge_created', `${req.user!.name} created challenge: "${title}".`);

  return res.status(201).json({ id, ok: true });
});

groupsRouter.post('/:id/challenges/:challengeId/complete', (req: Request, res: Response) => {
  const groupId = req.params.id;
  if (!getMembership(groupId, req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const challenge = db
    .prepare('SELECT completed_by_json, title FROM group_challenges WHERE id = ? AND group_id = ?')
    .get(req.params.challengeId, groupId) as { completed_by_json: string; title: string } | undefined;

  if (!challenge) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Challenge not found.' });
  }

  let completedBy: string[] = [];
  try {
    completedBy = JSON.parse(challenge.completed_by_json);
  } catch {
    completedBy = [];
  }

  if (!completedBy.includes(req.user!.id)) {
    completedBy.push(req.user!.id);
    db.prepare('UPDATE group_challenges SET completed_by_json = ? WHERE id = ?').run(
      JSON.stringify(completedBy),
      req.params.challengeId
    );
    logGroupActivity(
      groupId,
      req.user!.id,
      'challenge_completed',
      `${req.user!.name} completed challenge: "${challenge.title}".`
    );
  }

  return res.json({ ok: true, completedBy });
});

groupsRouter.post('/:id/ai-assist', async (req: Request, res: Response) => {
  const groupId = req.params.id;
  if (!getMembership(groupId, req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Not a member of this group.' });
  }

  const prompt = String(req.body?.prompt || '').trim();
  const mode = String(req.body?.mode || 'explain').trim(); // explain | summarize | quiz | study_plan
  if (!prompt && mode !== 'summarize') {
    return res.status(400).json({ error: 'MISSING_PROMPT', message: 'Please enter a question or topic for the group AI assistant.' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'GEMINI_NOT_CONFIGURED',
      message: 'Gemini API key is not configured on the server.',
    });
  }

  try {
    const group = db.prepare('SELECT name, description, objectives, subjects_json FROM study_groups WHERE id = ?').get(groupId) as {
      name: string;
      description: string;
      objectives: string;
      subjects_json: string;
    };

    const recentDiscussions = db
      .prepare(
        `SELECT d.message, d.topic, u.name as author_name
         FROM group_discussions d JOIN users u ON u.id = d.user_id
         WHERE d.group_id = ? ORDER BY d.created_at DESC LIMIT 12`
      )
      .all(groupId) as Array<{ message: string; topic: string; author_name: string }>;

    const sharedNotes = db
      .prepare('SELECT title, content, topic FROM shared_notes WHERE group_id = ? ORDER BY updated_at DESC LIMIT 6')
      .all(groupId) as Array<{ title: string; content: string; topic: string }>;

    const ai = new GoogleGenAI({ apiKey });
    const systemContext = `You are MEDHIXA Group Learning Assistant for the study group "${group.name}".
Group Objectives: ${group.objectives || 'Collaborative concept mastery'}
Subjects: ${group.subjects_json}
Recent Group Discussions:
${recentDiscussions.map((d) => `- ${d.author_name} (${d.topic || 'General'}): ${d.message}`).join('\n') || 'None yet.'}
Shared Group Notes:
${sharedNotes.map((n) => `- ${n.title}: ${n.content.slice(0, 200)}`).join('\n') || 'None yet.'}

IMPORTANT PRIVACY RULE: Only use the shared group context above. Never invent or expose private individual student scores.
Task Mode: ${mode}
Student Request: ${prompt || 'Summarize our recent group discussions and suggest next collaborative steps.'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemContext,
    });

    const reply = response.text || 'Unable to generate a response.';
    return res.json({ reply });
  } catch (err) {
    console.error('Group AI assist error:', err);
    return res.status(502).json({ error: 'AI_FAILED', message: 'Failed to get response from Gemini AI.' });
  }
});
