import crypto from 'node:crypto';
import { Request, Response, Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { extractSessionUser } from './auth.ts';
import { db } from './db.ts';

export const videoRouter = Router();

export type VideoProviderId = 'programmatic' | 'wan-2.2' | 'hunyuan-video' | 'ltx-video' | 'google-veo';

function getVideoProviders() {
  const wanUrl = (process.env.WAN_VIDEO_API_URL || '').trim();
  const hunyuanUrl = (process.env.HUNYUAN_VIDEO_API_URL || '').trim();
  const ltxUrl = (process.env.LTX_VIDEO_API_URL || '').trim();
  const veoKey = (process.env.VEO_API_KEY || process.env.GOOGLE_VEO_API_KEY || '').trim();

  return [
    {
      id: 'programmatic' as VideoProviderId,
      name: 'Programmatic Educational Animation',
      type: 'built-in',
      configured: true,
      license: 'MIT (Built-in)',
      description: 'Generates animated SVG diagrams, subtitles, and narration without external GPU servers.',
    },
    {
      id: 'wan-2.2' as VideoProviderId,
      name: 'Wan 2.2 (Open-Weight)',
      type: 'open-source-diffusion',
      configured: Boolean(wanUrl),
      envKey: 'WAN_VIDEO_API_URL',
      license: 'Apache-2.0',
      description: 'Text-to-video & image-to-video via hosted inference or ComfyUI server.',
    },
    {
      id: 'hunyuan-video' as VideoProviderId,
      name: 'HunyuanVideo (Open-Weight)',
      type: 'open-source-diffusion',
      configured: Boolean(hunyuanUrl),
      envKey: 'HUNYUAN_VIDEO_API_URL',
      license: 'Tencent Hunyuan Community License',
      description: 'High-resolution open-weight video generation via hosted GPU endpoint.',
    },
    {
      id: 'ltx-video' as VideoProviderId,
      name: 'LTX-Video (Open-Weight)',
      type: 'open-source-diffusion',
      configured: Boolean(ltxUrl),
      envKey: 'LTX_VIDEO_API_URL',
      license: 'Open Weights',
      description: 'Fast real-time DiT video generation via hosted inference.',
    },
    {
      id: 'google-veo' as VideoProviderId,
      name: 'Google Veo',
      type: 'commercial-api',
      configured: Boolean(veoKey && veoKey !== 'YOUR_VEO_API_KEY'),
      envKey: 'VEO_API_KEY',
      license: 'Commercial API',
      description: 'Google Veo video generation API.',
    },
  ];
}

videoRouter.get('/status', (_req: Request, res: Response) => {
  const providers = getVideoProviders();
  res.json({
    veoConfigured: providers.find((p) => p.id === 'google-veo')?.configured || false,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
    providers,
  });
});

async function runVideoJobAsync(jobId: string) {
  const job = db.prepare('SELECT * FROM video_jobs WHERE id = ?').get(jobId) as any;
  if (!job) return;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey || geminiKey === 'MY_GEMINI_API_KEY') {
    db.prepare(
      "UPDATE video_jobs SET status = 'failed', progress = 0, error_message = ?, updated_at = datetime('now') WHERE id = ?"
    ).run('GEMINI_API_KEY is not configured on the server.', jobId);
    return;
  }

  try {
    db.prepare("UPDATE video_jobs SET status = 'scripting', progress = 25, updated_at = datetime('now') WHERE id = ?").run(
      jobId
    );

    const ai = new GoogleGenAI({ apiKey: geminiKey });
    const prompt = `Create a structured educational video production blueprint for:
Subject: ${job.subject}
Topic: ${job.topic}
Language: ${job.language}
Level: ${job.level}
Target Duration: ${job.duration}
Visual Style: ${job.style}

Return JSON with:
- title (string)
- summary (string)
- scenes (array of 4 objects, each with: sceneNumber (number), title (string), durationSeconds (number), narration (string), visualPrompt (string), keyTakeaway (string))`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  durationSeconds: { type: Type.NUMBER },
                  narration: { type: Type.STRING },
                  visualPrompt: { type: Type.STRING },
                  keyTakeaway: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const blueprint = JSON.parse(response.text || '{}');
    db.prepare(
      "UPDATE video_jobs SET status = 'rendering', progress = 70, blueprint_json = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(JSON.stringify(blueprint), jobId);

    const providers = getVideoProviders();
    const selected = providers.find((p) => p.id === job.provider) || providers[0];

    if (selected.id !== 'programmatic' && !selected.configured) {
      db.prepare(
        "UPDATE video_jobs SET status = 'failed', progress = 70, error_message = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(
        `${selected.name} is not configured (${selected.envKey} missing). Script & storyboard were generated; switch provider to "Programmatic Educational Animation" or configure ${selected.envKey}.`,
        jobId
      );
      return;
    }

    db.prepare(
      "UPDATE video_jobs SET status = 'completed', progress = 100, updated_at = datetime('now') WHERE id = ?"
    ).run(jobId);
  } catch (err) {
    db.prepare(
      "UPDATE video_jobs SET status = 'failed', error_message = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(err instanceof Error ? err.message : 'Video generation failed.', jobId);
  }
}

videoRouter.post('/jobs', (req: Request, res: Response) => {
  const user = extractSessionUser(req);
  const userId = user?.id || 'guest';
  const subject = String(req.body?.subject || '').trim();
  const topic = String(req.body?.topic || '').trim();
  const language = String(req.body?.language || 'English').trim();
  const level = String(req.body?.level || 'Beginner').trim();
  const duration = String(req.body?.duration || '3-5 minutes').trim();
  const style = String(req.body?.style || 'Visual Diagram & Narration').trim();
  const provider = String(req.body?.provider || 'programmatic').trim();

  if (!subject || !topic) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Subject and topic are required.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO video_jobs (id, user_id, subject, topic, language, level, duration, style, provider, status, progress)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued', 10)`
  ).run(id, userId, subject, topic, language, level, duration, style, provider);

  setTimeout(() => {
    runVideoJobAsync(id);
  }, 50);

  return res.status(202).json({ id, status: 'queued', progress: 10 });
});

videoRouter.get('/jobs', (req: Request, res: Response) => {
  const user = extractSessionUser(req);
  const userId = user?.id || 'guest';
  const jobs = db
    .prepare('SELECT * FROM video_jobs WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(userId);
  return res.json({ jobs });
});

videoRouter.get('/jobs/:id', (req: Request, res: Response) => {
  const job = db.prepare('SELECT * FROM video_jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'NOT_FOUND', message: 'Video job not found.' });
  return res.json({ job });
});

videoRouter.post('/jobs/:id/retry', (req: Request, res: Response) => {
  const job = db.prepare('SELECT id FROM video_jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'NOT_FOUND', message: 'Video job not found.' });
  db.prepare(
    "UPDATE video_jobs SET status = 'queued', progress = 10, error_message = '', updated_at = datetime('now') WHERE id = ?"
  ).run(req.params.id);
  setTimeout(() => {
    runVideoJobAsync(req.params.id);
  }, 50);
  return res.json({ ok: true, status: 'queued' });
});
