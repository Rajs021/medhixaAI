import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import { initDatabase } from './server/db.ts';
import { authRouter } from './server/auth.ts';
import { learningRouter } from './server/learning.ts';
import { groupsRouter } from './server/groups.ts';
import { adminRouter } from './server/admin.ts';
import { resourcesRouter } from './server/resources.ts';
import { videoRouter } from './server/video.ts';
import { aiRoutes } from './server/ai-routes.ts';
import { multilingualRouter } from './server/multilingual.ts';

// Load .env and .env.local without overwriting already-injected environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: false, quiet: true });

const currentFilePath = fileURLToPath(import.meta.url);
const isBundledServer = currentFilePath.endsWith(`${path.sep}dist${path.sep}server.js`);
const isProduction = process.env.NODE_ENV === 'production' || isBundledServer;

function resolvePort(): number {
  const raw = process.env.PORT;
  if (!raw) return 3000;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    console.warn(`Invalid PORT="${raw}", falling back to default port 3000.`);
    return 3000;
  }
  return parsed;
}

function getLocalNetworkIps(): string[] {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];
  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      const isIPv4 = entry.family === 'IPv4' || (entry.family as unknown) === 4;
      if (isIPv4 && !entry.internal && entry.address && !entry.address.startsWith('169.254.')) {
        ips.push(entry.address);
      }
    }
  }
  return ips;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs = 45000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`AI request timed out after ${Math.round(timeoutMs / 1000)}s`);
      (err as Error & { code?: string }).code = 'AI_TIMEOUT';
      reject(err);
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

interface ClassifiedError {
  status: number;
  code: string;
  message: string;
  retryable: boolean;
}

function classifyGeminiError(err: unknown, fallbackCode: string): ClassifiedError {
  const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown AI error');
  const statusProp = (err as { status?: number; code?: string | number })?.status;
  const codeProp = (err as { code?: string | number })?.code;
  const msgLower = rawMessage.toLowerCase();

  if (codeProp === 'AI_TIMEOUT' || msgLower.includes('timed out')) {
    return {
      status: 504,
      code: 'AI_TIMEOUT',
      message: 'The AI service took too long to respond. Please try again.',
      retryable: true,
    };
  }
  if (
    statusProp === 401 ||
    statusProp === 403 ||
    msgLower.includes('api_key_invalid') ||
    msgLower.includes('api key not valid') ||
    msgLower.includes('permission_denied') ||
    msgLower.includes('unauthorized')
  ) {
    return {
      status: 401,
      code: 'GEMINI_INVALID_KEY',
      message: 'The configured Gemini API key is invalid or lacks permission.',
      retryable: false,
    };
  }
  if (
    statusProp === 429 ||
    msgLower.includes('resource_exhausted') ||
    msgLower.includes('rate limit') ||
    msgLower.includes('quota')
  ) {
    return {
      status: 429,
      code: 'GEMINI_RATE_LIMIT',
      message: 'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
      retryable: false,
    };
  }
  if (statusProp === 404 || msgLower.includes('not_found')) {
    return {
      status: 502,
      code: 'GEMINI_MODEL_UNAVAILABLE',
      message: 'Requested Gemini model is unavailable for this API key.',
      retryable: false,
    };
  }
  if (err instanceof SyntaxError || msgLower.includes('malformed') || msgLower.includes('empty response')) {
    return {
      status: 502,
      code: 'AI_BAD_RESPONSE',
      message: 'AI returned an unexpected format. Please retry.',
      retryable: true,
    };
  }
  return {
    status: 502,
    code: fallbackCode,
    message: 'AI service request failed. Please try again.',
    retryable: true,
  };
}

async function withRetry<T>(fn: () => Promise<T>, timeoutMs = 45000, retries = 1): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await withTimeout(fn(), timeoutMs);
    } catch (err) {
      lastErr = err;
      const classified = classifyGeminiError(err, 'AI_ERROR');
      if (!classified.retryable || i >= retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
  }
  throw lastErr;
}

function safeParseJson<T>(raw: string | undefined, fallbackErrorMsg: string): T {
  if (!raw || !raw.trim()) {
    throw new Error(fallbackErrorMsg);
  }
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned) as T;
}

const VALID_CATEGORIES = [
  'Computer Science',
  'Programming',
  'Engineering',
  'Electronics',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Medical',
  'History',
  'Economics',
  'Other subjects',
] as const;

const VALID_DIAGRAM_TYPES = new Set([
  'flowchart',
  'process',
  'mindmap',
  'system',
  'timeline',
  'graph',
]);

const VALID_NODE_ROLES = new Set([
  'core',
  'input',
  'process',
  'output',
  'warning',
  'highlight',
]);

function normalizeCategory(cat: string | undefined): string {
  if (!cat) return 'Computer Science';
  const match = VALID_CATEGORIES.find((c) => c.toLowerCase() === cat.toLowerCase());
  return match || 'Other subjects';
}

function normalizeDiagram(rawDiagram: any, fallbackTitle: string, fallbackType = 'flowchart') {
  const diagramType = VALID_DIAGRAM_TYPES.has(rawDiagram?.diagramType)
    ? rawDiagram.diagramType
    : VALID_DIAGRAM_TYPES.has(fallbackType)
    ? fallbackType
    : 'flowchart';

  const nodes =
    Array.isArray(rawDiagram?.nodes) && rawDiagram.nodes.length > 0
      ? rawDiagram.nodes.slice(0, 6).map((n: any, idx: number) => ({
          id: String(n.id || `node-${idx + 1}`),
          label: String(n.label || 'Concept Node'),
          sublabel: n.sublabel ? String(n.sublabel) : undefined,
          role: VALID_NODE_ROLES.has(n.role) ? n.role : 'process',
        }))
      : [
          { id: 'node-1', label: 'Input', role: 'input' },
          { id: 'node-2', label: fallbackTitle, role: 'core' },
          { id: 'node-3', label: 'Outcome', role: 'output' },
        ];

  const nodeIds = new Set(nodes.map((n: any) => n.id));
  const edges = Array.isArray(rawDiagram?.edges)
    ? rawDiagram.edges
        .filter((e: any) => nodeIds.has(String(e.from)) && nodeIds.has(String(e.to)))
        .map((e: any) => ({
          from: String(e.from),
          to: String(e.to),
          label: e.label ? String(e.label) : undefined,
        }))
    : [];

  return {
    title: String(rawDiagram?.title || fallbackTitle),
    diagramType,
    caption: String(rawDiagram?.caption || `${fallbackTitle} visual blueprint`),
    safetyNote: rawDiagram?.safetyNote ? String(rawDiagram.safetyNote) : undefined,
    nodes,
    edges,
  };
}

async function startServer() {
  const PORT = resolvePort();
  const HOST = process.env.HOST?.trim() || '0.0.0.0';

  const app = express();
  const httpServer = http.createServer(app);

  app.use(express.json({ limit: '1mb' }));

  // Handle malformed JSON request bodies cleanly
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'INVALID_JSON', message: 'Request body must be valid JSON.' });
      return;
    }
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'PAYLOAD_TOO_LARGE', message: 'Request payload exceeds 1MB limit.' });
      return;
    }
    next(err);
  });

  initDatabase();

  app.use('/api/auth', authRouter);
  app.use('/api/learning', learningRouter);
  app.use('/api/groups', groupsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/resources', resourcesRouter);
  app.use('/api/video', videoRouter);
  app.use('/api/ai', aiRoutes);
  app.use('/api/multilingual', multilingualRouter);

  app.get('/api/youtube/search', async (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Search query q is required.' });
      return;
    }
    const ytKey = process.env.YOUTUBE_API_KEY?.trim();
    if (!ytKey || ytKey === 'YOUR_YOUTUBE_API_KEY') {
      res.status(503).json({
        error: 'YOUTUBE_NOT_CONFIGURED',
        message: 'YouTube Data API key (YOUTUBE_API_KEY) is not configured on the server.',
        items: [],
      });
      return;
    }
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=6&q=${encodeURIComponent(q)}&key=${encodeURIComponent(ytKey)}`;
      const ytRes = await fetch(url);
      if (!ytRes.ok) {
        res.status(ytRes.status).json({ error: 'YOUTUBE_API_ERROR', message: 'YouTube API request failed.', items: [] });
        return;
      }
      const data = (await ytRes.json()) as {
        items?: Array<{
          id?: { videoId?: string };
          snippet?: { title?: string; channelTitle?: string; description?: string; thumbnails?: { medium?: { url?: string } } };
        }>;
      };
      const items = (data.items || [])
        .filter((it) => it.id?.videoId)
        .map((it) => ({
          videoId: it.id!.videoId!,
          title: it.snippet?.title || 'Untitled Video',
          channelTitle: it.snippet?.channelTitle || 'YouTube',
          description: it.snippet?.description || '',
          thumbnailUrl: it.snippet?.thumbnails?.medium?.url || '',
        }));
      res.json({ items });
    } catch (err) {
      console.error('YouTube search error:', err);
      res.status(502).json({ error: 'YOUTUBE_FETCH_FAILED', message: 'Failed to reach YouTube Data API.', items: [] });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const aiConfigured = Boolean(getAiClient());
    res.json({
      ok: true,
      aiConfigured,
      mode: isProduction ? 'production' : 'development',
      port: PORT,
    });
  });

  app.post('/api/analyze-query', async (req: Request, res: Response) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 300) : '';
    if (!query) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Query is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const result = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Analyze this student learning query and extract the core concept, academic category, summary, recommended level, difficulty, and 2-4 essential prerequisite concepts.\n\nStudent query: "${query}"`,
          config: {
            systemInstruction:
              'You are MEDHIXA, an educational concept analyzer. Return accurate academic categorization and concise prerequisite explanations. Valid categories: Computer Science, Programming, Engineering, Electronics, Mathematics, Physics, Chemistry, Biology, Medical, History, Economics, Other subjects.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                topicTitle: { type: Type.STRING },
                category: { type: Type.STRING },
                summary: { type: Type.STRING },
                recommendedLevel: { type: Type.STRING },
                recommendedDifficulty: { type: Type.STRING },
                prerequisites: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      whyUseful: { type: Type.STRING },
                    },
                    required: ['title', 'difficulty', 'whyUseful'],
                  },
                },
              },
              required: ['topicTitle', 'category', 'summary', 'recommendedLevel', 'recommendedDifficulty', 'prerequisites'],
            },
          },
        })
      );

      const parsed = safeParseJson<{
        topicTitle: string;
        category: string;
        summary: string;
        recommendedLevel: string;
        recommendedDifficulty: string;
        prerequisites: { title: string; difficulty: string; whyUseful: string }[];
      }>(result.text, 'Empty response from AI');

      res.json({
        originalQuery: query,
        topicTitle: parsed.topicTitle || query,
        category: normalizeCategory(parsed.category),
        summary: parsed.summary || `Structured breakdown of ${query}.`,
        recommendedLevel: parsed.recommendedLevel || 'Undergraduate',
        recommendedDifficulty:
          parsed.recommendedDifficulty === 'Beginner' || parsed.recommendedDifficulty === 'Advanced'
            ? parsed.recommendedDifficulty
            : 'Intermediate',
        prerequisites: Array.isArray(parsed.prerequisites) ? parsed.prerequisites.slice(0, 5) : [],
        sourceMode: 'gemini-ai',
      });
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_ANALYSIS_FAILED');
      console.error('analyze-query error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/generate-lesson', async (req: Request, res: Response) => {
    const config = req.body?.config;
    if (!config || typeof config.topic !== 'string' || !config.topic.trim()) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Valid lesson configuration with topic is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const topicText = config.topic.trim().slice(0, 200);
    const sceneCount = String(config.videoLength || '').startsWith('Short')
      ? 6
      : String(config.videoLength || '').startsWith('Detailed')
      ? 9
      : 7;

    try {
      const prompt = `Create a complete, factually accurate, deeply educational personalized learning experience for:
Topic: ${topicText}
Category: ${config.category || 'Computer Science'}
Language for narration, subtitles, story, notes, quiz, flashcards: ${config.language || 'English'}
Technical terminology handling: ${config.terminologyPreference || 'Explain difficult terms only'} (Terminology language preference: ${config.terminologyLanguage || 'English'})
Storytelling Genre: ${config.genre || 'Standard Educational'} (adapt narrative style and analogies to this genre WITHOUT distorting scientific/academic facts)
Academic Level: ${config.academicLevel || 'Undergraduate'}
Difficulty: ${config.difficulty || 'Intermediate'}
Teaching Style: ${config.teachingStyle || 'Step-by-step'}
Learning Goal: ${config.learningGoal || 'Conceptual understanding'}
Target Scenes: ${sceneCount}
Custom Student Instructions: ${String(config.customInstructions || 'None').slice(0, 400)}

For Telugu or Hindi, write natural, fluent educational prose in that language while keeping essential standard technical terms in English where academically helpful and explaining them clearly.
Each scene must include a structured diagram blueprint (nodes and edges) suitable for rendering an interactive SVG schematic.`;

      const result = await withRetry(
        () =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              systemInstruction:
                'You are MEDHIXA, an expert educational architect and multilingual teacher. Return strictly valid JSON matching the requested schema. For medical/clinical topics, clarify educational purpose vs medical advice.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                  difficultyAssessment: { type: Type.STRING },
                  terminology: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        term: { type: Type.STRING },
                        simpleMeaning: { type: Type.STRING },
                        academicMeaning: { type: Type.STRING },
                        nativeExplanation: { type: Type.STRING },
                      },
                      required: ['term', 'simpleMeaning', 'academicMeaning', 'nativeExplanation'],
                    },
                  },
                  conceptualExplanation: { type: Type.STRING },
                  analogies: { type: Type.ARRAY, items: { type: Type.STRING } },
                  realWorldApplications: { type: Type.ARRAY, items: { type: Type.STRING } },
                  commonMisconceptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  genreStory: { type: Type.STRING },
                  visualInstructions: { type: Type.STRING },
                  scenes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        sceneNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        narration: { type: Type.STRING },
                        visualDescription: { type: Type.STRING },
                        durationSeconds: { type: Type.INTEGER },
                        keyTerminology: { type: Type.ARRAY, items: { type: Type.STRING } },
                        subtitle: { type: Type.STRING },
                        educationalPurpose: { type: Type.STRING },
                        visualType: { type: Type.STRING },
                        diagram: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            diagramType: { type: Type.STRING },
                            caption: { type: Type.STRING },
                            safetyNote: { type: Type.STRING },
                            nodes: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  id: { type: Type.STRING },
                                  label: { type: Type.STRING },
                                  sublabel: { type: Type.STRING },
                                  role: { type: Type.STRING },
                                },
                                required: ['id', 'label', 'role'],
                              },
                            },
                            edges: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  from: { type: Type.STRING },
                                  to: { type: Type.STRING },
                                  label: { type: Type.STRING },
                                },
                                required: ['from', 'to'],
                              },
                            },
                          },
                          required: ['title', 'diagramType', 'caption', 'nodes', 'edges'],
                        },
                      },
                      required: [
                        'sceneNumber',
                        'title',
                        'narration',
                        'visualDescription',
                        'durationSeconds',
                        'keyTerminology',
                        'subtitle',
                        'educationalPurpose',
                        'visualType',
                        'diagram',
                      ],
                    },
                  },
                  notes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING },
                        points: { type: Type.ARRAY, items: { type: Type.STRING } },
                        formulaOrKeyRule: { type: Type.STRING },
                      },
                      required: ['heading', 'points'],
                    },
                  },
                  quiz: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctIndex: { type: Type.INTEGER },
                        explanation: { type: Type.STRING },
                      },
                      required: ['question', 'options', 'correctIndex', 'explanation'],
                    },
                  },
                  flashcards: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        front: { type: Type.STRING },
                        back: { type: Type.STRING },
                        hint: { type: Type.STRING },
                      },
                      required: ['front', 'back', 'hint'],
                    },
                  },
                  relatedTopics: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        relation: { type: Type.STRING },
                        summary: { type: Type.STRING },
                      },
                      required: ['title', 'relation', 'summary'],
                    },
                  },
                  suggestedYouTubeQuery: { type: Type.STRING },
                },
                required: [
                  'title',
                  'category',
                  'summary',
                  'learningObjectives',
                  'terminology',
                  'conceptualExplanation',
                  'analogies',
                  'realWorldApplications',
                  'commonMisconceptions',
                  'genreStory',
                  'scenes',
                  'notes',
                  'quiz',
                  'flashcards',
                  'relatedTopics',
                  'suggestedYouTubeQuery',
                ],
              },
            },
          }),
        60000,
        1
      );

      const parsed = safeParseJson<Record<string, any>>(result.text, 'Malformed lesson payload');
      if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
        throw new Error('Empty response: lesson returned no scenes');
      }

      const now = new Date().toISOString();
      const normalizedScenes = parsed.scenes.map((s: any, idx: number) => {
        const vt = VALID_DIAGRAM_TYPES.has(s.visualType) ? s.visualType : 'process';
        const sceneTitle = String(s.title || `Scene ${idx + 1}`);
        return {
          sceneNumber: idx + 1,
          title: sceneTitle,
          narration: String(s.narration || ''),
          visualDescription: String(s.visualDescription || ''),
          durationSeconds: Math.max(15, Math.min(90, Number(s.durationSeconds) || 30)),
          keyTerminology: Array.isArray(s.keyTerminology) ? s.keyTerminology.map(String) : [],
          subtitle: String(s.subtitle || s.narration || ''),
          educationalPurpose: String(s.educationalPurpose || 'Build conceptual clarity'),
          visualType: vt,
          diagram: normalizeDiagram(s.diagram, sceneTitle, vt),
        };
      });

      const lesson = {
        id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: now,
        lastAccessedAt: now,
        sourceMode: 'gemini-ai',
        config,
        title: String(parsed.title || topicText),
        category: normalizeCategory(parsed.category || config.category),
        summary: String(parsed.summary || config.summary || ''),
        learningObjectives: Array.isArray(parsed.learningObjectives) ? parsed.learningObjectives.map(String) : [],
        prerequisites: Array.isArray(config.prerequisites) ? config.prerequisites : [],
        difficultyAssessment: String(parsed.difficultyAssessment || `${config.difficulty} · ${config.academicLevel}`),
        terminology: Array.isArray(parsed.terminology) ? parsed.terminology : [],
        conceptualExplanation: String(parsed.conceptualExplanation || ''),
        analogies: Array.isArray(parsed.analogies) ? parsed.analogies.map(String) : [],
        realWorldApplications: Array.isArray(parsed.realWorldApplications) ? parsed.realWorldApplications.map(String) : [],
        commonMisconceptions: Array.isArray(parsed.commonMisconceptions) ? parsed.commonMisconceptions.map(String) : [],
        genreStory: String(parsed.genreStory || ''),
        narrationScript: normalizedScenes.map((s: any) => `[Scene ${s.sceneNumber}: ${s.title}]\n${s.narration}`).join('\n\n'),
        scenes: normalizedScenes,
        visualInstructions: String(parsed.visualInstructions || 'Interactive scene-by-scene schematics.'),
        subtitles: normalizedScenes.map((s: any) => s.subtitle),
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        quiz: Array.isArray(parsed.quiz)
          ? parsed.quiz.map((q: any, i: number) => ({
              id: `ai-q-${i}`,
              question: String(q.question),
              options: Array.isArray(q.options) ? q.options.map(String) : [],
              correctIndex: Math.max(0, Number(q.correctIndex) || 0),
              explanation: String(q.explanation || ''),
            }))
          : [],
        flashcards: Array.isArray(parsed.flashcards)
          ? parsed.flashcards.map((f: any, i: number) => ({
              id: `ai-fc-${i}`,
              front: String(f.front),
              back: String(f.back),
              hint: String(f.hint || ''),
              mastered: false,
            }))
          : [],
        relatedTopics: Array.isArray(parsed.relatedTopics)
          ? parsed.relatedTopics.map((r: any) => ({
              title: String(r.title),
              relation: ['prerequisite', 'related', 'advanced', 'application'].includes(r.relation)
                ? r.relation
                : 'related',
              summary: String(r.summary || ''),
            }))
          : [],
        suggestedYouTubeQuery: String(parsed.suggestedYouTubeQuery || `${topicText} visual explanation`),
        audioStatus: 'not-generated',
        completedScenes: [1],
        saved: false,
      };

      res.json(lesson);
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_GENERATION_FAILED');
      console.error('generate-lesson error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/explain-differently', async (req: Request, res: Response) => {
    const { topic, mode, language, currentSceneTitle, previousModes } = req.body || {};
    if (typeof topic !== 'string' || !topic.trim() || typeof mode !== 'string' || !mode.trim()) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Topic and adaptive mode are required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const prompt = `A student is studying "${topic.trim().slice(0, 200)}" (currently viewing "${String(currentSceneTitle || 'overview').slice(0, 150)}") and clicked "Explain it differently" choosing mode: "${mode}".
Language: ${language || 'English'}.
Previously tried explanation angles: ${Array.isArray(previousModes) ? previousModes.slice(0, 10).join(', ') : 'none'}.
Do NOT repeat previous explanations. Give a genuinely fresh angle tailored to "${mode}".
If mode is "diagram", include a 4-5 node diagram blueprint.`;

      const result = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a patient, adaptive AI tutor. Change your teaching strategy completely when a student asks for a different explanation.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                modeLabel: { type: Type.STRING },
                headline: { type: Type.STRING },
                explanation: { type: Type.STRING },
                analogyOrExample: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                diagram: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    diagramType: { type: Type.STRING },
                    caption: { type: Type.STRING },
                    nodes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          label: { type: Type.STRING },
                          sublabel: { type: Type.STRING },
                          role: { type: Type.STRING },
                        },
                        required: ['id', 'label', 'role'],
                      },
                    },
                    edges: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          from: { type: Type.STRING },
                          to: { type: Type.STRING },
                          label: { type: Type.STRING },
                        },
                        required: ['from', 'to'],
                      },
                    },
                  },
                },
              },
              required: ['modeLabel', 'headline', 'explanation', 'analogyOrExample', 'steps'],
            },
          },
        })
      );

      const parsed = safeParseJson<Record<string, any>>(result.text, 'Malformed adaptive response');
      res.json({
        id: `adapt-${Date.now()}`,
        mode,
        modeLabel: parsed.modeLabel || mode,
        language: language || 'English',
        headline: parsed.headline || topic,
        explanation: String(parsed.explanation || ''),
        analogyOrExample: String(parsed.analogyOrExample || ''),
        steps: Array.isArray(parsed.steps) ? parsed.steps.map(String) : [],
        diagram: parsed.diagram?.nodes?.length ? normalizeDiagram(parsed.diagram, topic) : undefined,
        sourceMode: 'gemini-ai',
      });
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_ADAPTIVE_FAILED');
      console.error('explain-differently error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/doubt-assistant', async (req: Request, res: Response) => {
    const { question, topic, language, currentScene, lessonSummary, history } = req.body || {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Question is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const historyText = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: any) => `${m.role === 'user' ? 'Student' : 'MEDHIXA'}: ${String(m.content || '').slice(0, 400)}`)
            .join('\n')
        : '';

      const prompt = `Topic: ${String(topic || 'General Concept').slice(0, 200)}
Lesson Summary: ${String(lessonSummary || 'N/A').slice(0, 500)}
Current Scene Context: ${String(currentScene || 'N/A').slice(0, 500)}
Preferred Language: ${language || 'English'}
Recent Conversation:\n${historyText}

Student Question: "${question.trim().slice(0, 500)}"`;

      const result = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are the MEDHIXA Contextual Doubt Assistant. Be warm, patient, encouraging, and never shame the student. Answer clearly in the preferred language while preserving standard English technical terms with explanations. Never hallucinate certainty. For medical topics, always include a brief educational vs professional medical advice distinction in medicalNotice.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                answer: { type: Type.STRING },
                medicalNotice: { type: Type.STRING },
                suggestedFollowUps: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['answer', 'suggestedFollowUps'],
            },
          },
        })
      );

      const parsed = safeParseJson<{ answer: string; medicalNotice?: string; suggestedFollowUps: string[] }>(
        result.text,
        'Malformed doubt response'
      );

      res.json({
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: String(parsed.answer || ''),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sceneContext: currentScene || undefined,
        medicalNotice: parsed.medicalNotice || undefined,
        suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps) ? parsed.suggestedFollowUps.slice(0, 4) : [],
        sourceMode: 'gemini-ai',
      });
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_DOUBT_FAILED');
      console.error('doubt-assistant error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/translate-terminology', async (req: Request, res: Response) => {
    const { input, language, category } = req.body || {};
    if (typeof input !== 'string' || !input.trim()) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Input term or lecture sentence is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const cleanInput = input.trim().slice(0, 500);
      const prompt = `A student heard this in a lecture or textbook and does not understand what their faculty meant:
"${cleanInput}"
Academic Category: ${category || 'General'}
Selected Language: ${language || 'English'}

Decode it clearly: simple meaning, academic definition, concrete example, intuitive analogy, natural explanation in ${language || 'English'}, 3-5 related terms, and a clean suggested concept title to learn.`;

      const result = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are MEDHIXA’s Faculty Terminology Translator. Turn intimidating academic jargon into crystal-clear intuition while keeping technical accuracy.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                simpleMeaning: { type: Type.STRING },
                academicDefinition: { type: Type.STRING },
                example: { type: Type.STRING },
                analogy: { type: Type.STRING },
                nativeExplanation: { type: Type.STRING },
                relatedTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedTopic: { type: Type.STRING },
              },
              required: [
                'simpleMeaning',
                'academicDefinition',
                'example',
                'analogy',
                'nativeExplanation',
                'relatedTerms',
                'suggestedTopic',
              ],
            },
          },
        })
      );

      const parsed = safeParseJson<Record<string, any>>(result.text, 'Malformed terminology payload');
      res.json({
        id: `term-${Date.now()}`,
        originalPhrase: cleanInput,
        language: language || 'English',
        category: normalizeCategory(category),
        simpleMeaning: String(parsed.simpleMeaning || ''),
        academicDefinition: String(parsed.academicDefinition || ''),
        example: String(parsed.example || ''),
        analogy: String(parsed.analogy || ''),
        nativeExplanation: String(parsed.nativeExplanation || ''),
        relatedTerms: Array.isArray(parsed.relatedTerms) ? parsed.relatedTerms.map(String) : [],
        suggestedTopic: String(parsed.suggestedTopic || cleanInput.slice(0, 60)),
        sourceMode: 'gemini-ai',
      });
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_TERMINOLOGY_FAILED');
      console.error('translate-terminology error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/visual-diagram', async (req: Request, res: Response) => {
    const { topic, diagramType, language } = req.body || {};
    if (typeof topic !== 'string' || !topic.trim()) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Topic is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const cleanTopic = topic.trim().slice(0, 200);
    const targetType = VALID_DIAGRAM_TYPES.has(diagramType) ? diagramType : 'flowchart';

    try {
      const result = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Create a crisp, accurate ${targetType} diagram blueprint for "${cleanTopic}" in ${language || 'English'} with 4-6 clear nodes and directed edges. For medical/scientific topics include a short safetyNote.`,
          config: {
            systemInstruction:
              'Return strictly accurate educational diagram structures. Never fabricate misleading scientific claims.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                diagramType: { type: Type.STRING },
                caption: { type: Type.STRING },
                safetyNote: { type: Type.STRING },
                nodes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      label: { type: Type.STRING },
                      sublabel: { type: Type.STRING },
                      role: { type: Type.STRING },
                    },
                    required: ['id', 'label', 'role'],
                  },
                },
                edges: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      from: { type: Type.STRING },
                      to: { type: Type.STRING },
                      label: { type: Type.STRING },
                    },
                    required: ['from', 'to'],
                  },
                },
              },
              required: ['title', 'diagramType', 'caption', 'nodes', 'edges'],
            },
          },
        })
      );

      const parsed = safeParseJson<Record<string, any>>(result.text, 'Malformed diagram payload');
      res.json(normalizeDiagram(parsed, cleanTopic, targetType));
    } catch (err) {
      const classified = classifyGeminiError(err, 'AI_DIAGRAM_FAILED');
      console.error('visual-diagram error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 1200) : '';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'English';
    if (!text) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Text is required for TTS.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_NOT_CONFIGURED', message: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style: `Clear, warm, natural educational narrator speaking ${language}`,
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        }),
        45000
      );

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'TTS_EMPTY_RESPONSE', message: 'TTS model returned empty audio.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        engine: 'gemini-tts',
      });
    } catch (err) {
      const classified = classifyGeminiError(err, 'TTS_GENERATION_FAILED');
      console.error('tts error:', classified.code, err instanceof Error ? err.message : err);
      res.status(classified.status).json({ error: classified.code, message: classified.message });
    }
  });

  // Return JSON 404 for unknown /api/* routes before SPA fallback
  app.use('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        // Share Express HTTP server for Vite WebSocket/HMR so Vite never binds port 24678
        ws: disableHmr ? false : { server: httpServer },
        hmr: !disableHmr,
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      console.warn('Production dist/ directory not found. Run "npm run build" first.');
    }
  }

  // Global Express error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred.' });
    }
  });

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[MEDHIXA ERROR] Port ${PORT} is already in use on interface ${HOST}.`);
      console.error(`Another process is occupying port ${PORT} (preventing startup).`);
      console.error(`Fix: Stop the other process using port ${PORT}, or start on another port:`);
      console.error(`  macOS/Linux: PORT=${PORT + 1} npm run dev`);
      console.error(`  PowerShell:  $env:PORT=${PORT + 1}; npm run dev\n`);
      process.exit(1);
    }
    if (err.code === 'EACCES') {
      console.error(`\n[MEDHIXA ERROR] Permission denied binding to port ${PORT}. Try PORT=3000 or higher.\n`);
      process.exit(1);
    }
    console.error('\n[MEDHIXA ERROR] Server failed to start:', err);
    process.exit(1);
  });

  httpServer.listen(PORT, HOST, () => {
    const lanIps = getLocalNetworkIps();
    console.log('\nMEDHIXA SERVER STARTED SUCCESSFULLY');
    console.log(`Mode:        ${isProduction ? 'Production' : 'Development'}`);
    console.log(`Local:       http://localhost:${PORT}`);
    if (lanIps.length > 0) {
      lanIps.forEach((ip) => {
        console.log(`Network:     http://${ip}:${PORT}`);
      });
    } else {
      console.log('Network:     No external LAN IPv4 interface detected (localhost only)');
    }
    console.log(`API Health:  http://localhost:${PORT}/api/health`);
    console.log(`Gemini AI:   ${getAiClient() ? 'Configured' : 'Not configured (Offline demo fallback ready)'}`);
    console.log(`Note:        Bound to ${HOST}:${PORT} (${HOST} is the listening interface, not a browser URL).\n`);
  });

  const shutdown = (signal: string) => {
    console.log(`\nReceived ${signal}. Closing MEDHIXA server gracefully...`);
    httpServer.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
