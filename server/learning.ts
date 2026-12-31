import crypto from 'node:crypto';
import { Request, Response, Router } from 'express';
import { requireAuth } from './auth.ts';
import { db } from './db.ts';

export const learningRouter = Router();
learningRouter.use(requireAuth);

function computeMasteryStatus(score: number): string {
  if (score >= 85) return 'Strong';
  if (score >= 65) return 'Good';
  if (score >= 40) return 'Developing';
  return 'Needs Improvement';
}

function awardAchievementIfNew(userId: string, code: string, title: string, description: string): void {
  const existing = db
    .prepare('SELECT id FROM achievements WHERE user_id = ? AND code = ?')
    .get(userId, code);
  if (existing) return;

  db.prepare(
    'INSERT INTO achievements (id, user_id, code, title, description) VALUES (?, ?, ?, ?, ?)'
  ).run(crypto.randomUUID(), userId, code, title, description);

  db.prepare('INSERT INTO notifications (id, user_id, title, detail) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    userId,
    `Achievement Unlocked: ${title}`,
    description
  );
}

function recalculateMastery(
  userId: string,
  concept: string,
  category: string,
  deltaCorrect = 0,
  deltaTotal = 0,
  scenesCompleted?: number,
  totalScenes?: number
) {
  const existing = db
    .prepare('SELECT * FROM concept_mastery WHERE user_id = ? AND concept = ?')
    .get(userId, concept) as
    | {
        id: string;
        quiz_attempts_count: number;
        correct_answers: number;
        total_answers: number;
        scenes_completed: number;
        total_scenes: number;
      }
    | undefined;

  const newAttempts = (existing?.quiz_attempts_count || 0) + (deltaTotal > 0 ? 1 : 0);
  const newCorrect = (existing?.correct_answers || 0) + deltaCorrect;
  const newTotal = (existing?.total_answers || 0) + deltaTotal;
  const newScenes = Math.max(existing?.scenes_completed || 0, scenesCompleted ?? 0);
  const newTotalScenes = Math.max(existing?.total_scenes || 0, totalScenes ?? 0);

  // Evidence-based scoring:
  // - Quiz accuracy: up to 65 points (0 if no quizzes taken)
  // - Scene completion: up to 20 points
  // - Practice consistency: up to 15 points (5 pts per quiz attempt, max 3)
  const quizComponent = newTotal > 0 ? Math.round((newCorrect / newTotal) * 65) : 0;
  const sceneComponent =
    newTotalScenes > 0 ? Math.round((Math.min(newScenes, newTotalScenes) / newTotalScenes) * 20) : 0;
  const practiceComponent = Math.min(15, newAttempts * 5);

  const masteryScore = Math.min(100, quizComponent + sceneComponent + practiceComponent);
  const status = computeMasteryStatus(masteryScore);

  if (existing) {
    db.prepare(
      `UPDATE concept_mastery SET
        category = ?,
        mastery_score = ?,
        status = ?,
        quiz_attempts_count = ?,
        correct_answers = ?,
        total_answers = ?,
        scenes_completed = ?,
        total_scenes = ?,
        last_practiced_at = datetime('now')
      WHERE id = ?`
    ).run(
      category,
      masteryScore,
      status,
      newAttempts,
      newCorrect,
      newTotal,
      newScenes,
      newTotalScenes,
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO concept_mastery (
        id, user_id, concept, category, mastery_score, status,
        quiz_attempts_count, correct_answers, total_answers, scenes_completed, total_scenes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      userId,
      concept,
      category,
      masteryScore,
      status,
      newAttempts,
      newCorrect,
      newTotal,
      newScenes,
      newTotalScenes
    );
  }

  if (masteryScore >= 85) {
    awardAchievementIfNew(
      userId,
      'CONCEPT_MASTERED',
      'Concept Master',
      `Achieved Strong mastery (85%+) in ${concept}.`
    );
  }

  const totalConceptsRow = db
    .prepare('SELECT COUNT(*) as cnt FROM concept_mastery WHERE user_id = ?')
    .get(userId) as { cnt: number };
  if (totalConceptsRow.cnt >= 5) {
    awardAchievementIfNew(
      userId,
      'EXPLORER_5_CONCEPTS',
      'Curious Explorer',
      'Studied and tracked 5 or more distinct concepts.'
    );
  }

  return { masteryScore, status };
}

learningRouter.post('/activity', (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const activityType = String(req.body?.activityType || '').trim();
    const topic = String(req.body?.topic || '').trim();
    const category = String(req.body?.category || 'General').trim();
    const metadata = req.body?.metadata && typeof req.body.metadata === 'object' ? req.body.metadata : {};

    if (!activityType || !topic) {
      return res.status(400).json({ error: 'INVALID_ACTIVITY', message: 'activityType and topic are required.' });
    }

    db.prepare(
      'INSERT INTO learning_activities (id, user_id, activity_type, topic, category, metadata_json) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), userId, activityType, topic, category, JSON.stringify(metadata));

    if (activityType === 'scene_completed') {
      const scenesCompleted = Number(metadata.scenesCompleted || 1);
      const totalScenes = Number(metadata.totalScenes || 4);
      recalculateMastery(userId, topic, category, 0, 0, scenesCompleted, totalScenes);
    } else if (activityType === 'study_minutes') {
      const minutes = Math.max(1, Math.min(120, Number(metadata.minutes || 1)));
      db.prepare(
        'INSERT INTO learning_sessions (id, user_id, topic, category, duration_minutes) VALUES (?, ?, ?, ?, ?)'
      ).run(crypto.randomUUID(), userId, topic, category, minutes);

      const totalRow = db
        .prepare('SELECT COALESCE(SUM(duration_minutes), 0) as total FROM learning_sessions WHERE user_id = ?')
        .get(userId) as { total: number };
      if (totalRow.total >= 30) {
        awardAchievementIfNew(
          userId,
          'STUDY_30_MINS',
          'Focused Learner',
          'Logged 30+ minutes of active concept study.'
        );
      }
    }

    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('Activity log error:', err);
    return res.status(500).json({ error: 'ACTIVITY_FAILED', message: 'Failed to record learning activity.' });
  }
});

learningRouter.post('/quiz-attempt', (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const concept = String(req.body?.concept || '').trim();
    const category = String(req.body?.category || 'General').trim();
    const correctCount = Number(req.body?.correctCount ?? 0);
    const totalCount = Number(req.body?.totalCount ?? 0);
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];

    if (!concept || totalCount <= 0 || correctCount < 0 || correctCount > totalCount) {
      return res.status(400).json({ error: 'INVALID_QUIZ', message: 'Valid concept and quiz counts are required.' });
    }

    const score = Math.round((correctCount / totalCount) * 100);

    db.prepare(
      'INSERT INTO quiz_attempts (id, user_id, concept, category, score, correct_count, total_count, answers_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), userId, concept, category, score, correctCount, totalCount, JSON.stringify(answers));

    db.prepare(
      'INSERT INTO learning_activities (id, user_id, activity_type, topic, category, metadata_json) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      crypto.randomUUID(),
      userId,
      'quiz_completed',
      concept,
      category,
      JSON.stringify({ score, correctCount, totalCount })
    );

    const mastery = recalculateMastery(userId, concept, category, correctCount, totalCount);
    awardAchievementIfNew(userId, 'FIRST_QUIZ', 'First Assessment', 'Completed your first concept quiz.');

    return res.status(201).json({ score, mastery });
  } catch (err) {
    console.error('Quiz attempt error:', err);
    return res.status(500).json({ error: 'QUIZ_SAVE_FAILED', message: 'Failed to record quiz attempt.' });
  }
});

learningRouter.get('/dashboard', (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const masteryRecords = db
      .prepare('SELECT * FROM concept_mastery WHERE user_id = ? ORDER BY last_practiced_at DESC')
      .all(userId);

    const recentActivities = db
      .prepare('SELECT * FROM learning_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 25')
      .all(userId);

    const quizHistory = db
      .prepare('SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(userId);

    const studyRow = db
      .prepare('SELECT COALESCE(SUM(duration_minutes), 0) as total FROM learning_sessions WHERE user_id = ?')
      .get(userId) as { total: number };

    const achievements = db
      .prepare('SELECT * FROM achievements WHERE user_id = ? ORDER BY earned_at DESC')
      .all(userId);

    const notifications = db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(userId);

    // Adaptive recommendations based on actual mastery evidence
    const recommendations: Array<{
      concept: string;
      category: string;
      reason: string;
      action: string;
      priority: 'high' | 'medium';
    }> = [];

    for (const row of masteryRecords as Array<{
      concept: string;
      category: string;
      mastery_score: number;
      status: string;
      quiz_attempts_count: number;
    }>) {
      if (row.mastery_score < 40) {
        recommendations.push({
          concept: row.concept,
          category: row.category,
          reason: `Current mastery is ${row.mastery_score}% (${row.status}). Revisit foundational explanations and practice.`,
          action: 'Revisit & Practice Quiz',
          priority: 'high',
        });
      } else if (row.mastery_score < 65) {
        recommendations.push({
          concept: row.concept,
          category: row.category,
          reason: `Developing understanding (${row.mastery_score}%). Try "Explain It Differently" or a visual diagram.`,
          action: 'Strengthen Concept',
          priority: 'medium',
        });
      }
    }

    return res.json({
      masteryRecords,
      recommendations: recommendations.slice(0, 6),
      recentActivities,
      quizHistory,
      totalStudyMinutes: studyRow.total,
      achievements,
      notifications,
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err);
    return res.status(500).json({ error: 'DASHBOARD_FAILED', message: 'Failed to load learning dashboard.' });
  }
});

learningRouter.post('/notifications/read', (req: Request, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
  return res.json({ ok: true });
});

learningRouter.get('/resources', (req: Request, res: Response) => {
  const type = typeof req.query.type === 'string' ? req.query.type : undefined;
  const rows = type
    ? db
        .prepare('SELECT * FROM saved_resources WHERE user_id = ? AND resource_type = ? ORDER BY updated_at DESC')
        .all(req.user!.id, type)
    : db.prepare('SELECT * FROM saved_resources WHERE user_id = ? ORDER BY updated_at DESC').all(req.user!.id);
  return res.json({ resources: rows });
});

learningRouter.post('/resources', (req: Request, res: Response) => {
  try {
    const resourceType = String(req.body?.resourceType || '').trim();
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || 'General').trim();
    const content = req.body?.content;

    if (!resourceType || !title || content === undefined) {
      return res.status(400).json({ error: 'INVALID_RESOURCE', message: 'resourceType, title, and content are required.' });
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO saved_resources (id, user_id, resource_type, title, category, content_json) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, req.user!.id, resourceType, title, category, JSON.stringify(content));

    return res.status(201).json({ id, ok: true });
  } catch (err) {
    console.error('Save resource error:', err);
    return res.status(500).json({ error: 'RESOURCE_SAVE_FAILED', message: 'Failed to save resource.' });
  }
});

learningRouter.delete('/resources/:id', (req: Request, res: Response) => {
  const result = db
    .prepare('DELETE FROM saved_resources WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user!.id);
  return res.json({ deleted: result.changes > 0 });
});

learningRouter.get('/paths', (req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM learning_paths WHERE user_id = ? ORDER BY updated_at DESC')
    .all(req.user!.id);
  return res.json({ paths: rows });
});

learningRouter.post('/paths', (req: Request, res: Response) => {
  try {
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || 'General').trim();
    const goal = String(req.body?.goal || '').trim();
    const steps = Array.isArray(req.body?.steps) ? req.body.steps : [];

    if (!title) {
      return res.status(400).json({ error: 'INVALID_PATH', message: 'Path title is required.' });
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO learning_paths (id, user_id, title, category, goal, steps_json, progress_percent) VALUES (?, ?, ?, ?, ?, ?, 0)'
    ).run(id, req.user!.id, title, category, goal, JSON.stringify(steps));

    return res.status(201).json({ id, ok: true });
  } catch (err) {
    console.error('Create path error:', err);
    return res.status(500).json({ error: 'PATH_CREATE_FAILED', message: 'Failed to create learning path.' });
  }
});

learningRouter.put('/paths/:id', (req: Request, res: Response) => {
  const steps = Array.isArray(req.body?.steps) ? req.body.steps : undefined;
  const progressPercent =
    typeof req.body?.progressPercent === 'number' ? Math.max(0, Math.min(100, req.body.progressPercent)) : undefined;

  const existing = db
    .prepare('SELECT * FROM learning_paths WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user!.id) as { steps_json: string; progress_percent: number } | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Learning path not found.' });
  }

  db.prepare(
    "UPDATE learning_paths SET steps_json = ?, progress_percent = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
  ).run(
    steps ? JSON.stringify(steps) : existing.steps_json,
    progressPercent ?? existing.progress_percent,
    req.params.id,
    req.user!.id
  );

  return res.json({ ok: true });
});
