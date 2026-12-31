import { Request, Response, Router } from 'express';
import { requireAdmin } from './auth.ts';
import { db } from './db.ts';
import {
  getProviderStatuses,
  ProviderId,
  routeAiTask,
  TaskCategory,
  testProviderConnection,
} from './ai-orchestrator.ts';

export const aiRoutes = Router();

aiRoutes.get('/providers', (_req: Request, res: Response) => {
  res.json({ providers: getProviderStatuses() });
});

aiRoutes.patch('/providers/:id', requireAdmin, (req: Request, res: Response) => {
  const providerId = req.params.id;
  const enabled = typeof req.body?.enabled === 'boolean' ? (req.body.enabled ? 1 : 0) : undefined;
  const selectedModel = typeof req.body?.selectedModel === 'string' ? req.body.selectedModel.trim() : undefined;
  const priority = typeof req.body?.priority === 'number' ? Math.max(1, Math.min(100, req.body.priority)) : undefined;

  const existing = db.prepare('SELECT * FROM ai_provider_configs WHERE provider_id = ?').get(providerId) as
    | { enabled: number; selected_model: string; priority: number }
    | undefined;

  db.prepare(
    `INSERT INTO ai_provider_configs (provider_id, enabled, selected_model, priority, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(provider_id) DO UPDATE SET
       enabled = excluded.enabled,
       selected_model = excluded.selected_model,
       priority = excluded.priority,
       updated_at = datetime('now')`
  ).run(
    providerId,
    enabled ?? existing?.enabled ?? 1,
    selectedModel ?? existing?.selected_model ?? '',
    priority ?? existing?.priority ?? 10
  );

  return res.json({ ok: true, providers: getProviderStatuses() });
});

aiRoutes.post('/providers/:id/test', requireAdmin, async (req: Request, res: Response) => {
  const result = await testProviderConnection(req.params.id as ProviderId);
  return res.status(result.ok ? 200 : 502).json(result);
});

aiRoutes.post('/route', async (req: Request, res: Response) => {
  try {
    const prompt = String(req.body?.prompt || '').trim();
    if (!prompt) {
      return res.status(400).json({ error: 'MISSING_PROMPT', message: 'Prompt is required.' });
    }
    const result = await routeAiTask({
      prompt,
      systemPrompt: typeof req.body?.systemPrompt === 'string' ? req.body.systemPrompt : undefined,
      taskCategory: req.body?.taskCategory as TaskCategory | undefined,
      language: typeof req.body?.language === 'string' ? req.body.language : undefined,
      preferredProvider: req.body?.preferredProvider as ProviderId | undefined,
      preferredModel: typeof req.body?.preferredModel === 'string' ? req.body.preferredModel : undefined,
    });
    return res.json(result);
  } catch (err) {
    return res.status(502).json({
      error: 'AI_ROUTE_FAILED',
      message: err instanceof Error ? err.message : 'AI routing failed.',
    });
  }
});
