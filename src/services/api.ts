import {
  buildOfflineAdaptiveExplanation,
  buildOfflineDiagram,
  buildOfflineDoubtResponse,
  buildOfflineLessonExperience,
  buildOfflineTerminologyTranslation,
  buildOfflineTopicAnalysis,
} from '../data/demoKnowledgeBase';
import {
  AdaptiveExplanationResult,
  AdaptiveMode,
  ApiStatusSnapshot,
  CustomizationConfig,
  DiagramBlueprint,
  DiagramType,
  DoubtMessage,
  Language,
  LessonExperience,
  SubjectCategory,
  TerminologyTranslationResult,
  TopicAnalysis,
} from '../types/medhixa';

type StatusListener = (status: ApiStatusSnapshot) => void;

let currentStatus: ApiStatusSnapshot = {
  mode: 'offline-demo',
  aiConfigured: false,
  lastError: null,
  lastErrorCode: null,
};

const listeners = new Set<StatusListener>();

function updateStatus(partial: Partial<ApiStatusSnapshot>) {
  currentStatus = { ...currentStatus, ...partial };
  listeners.forEach((cb) => cb(currentStatus));
}

export function getConnectionStatus(): ApiStatusSnapshot {
  return currentStatus;
}

export function subscribeConnectionStatus(listener: StatusListener): () => void {
  listeners.add(listener);
  listener(currentStatus);
  return () => {
    listeners.delete(listener);
  };
}

export function clearConnectionError(): void {
  updateStatus({ lastError: null, lastErrorCode: null });
}

async function parseErrorResponse(res: Response): Promise<{ code: string; message: string }> {
  try {
    const data = await res.json();
    return {
      code: typeof data?.error === 'string' ? data.error : `HTTP_${res.status}`,
      message:
        typeof data?.message === 'string'
          ? data.message
          : `Server responded with status ${res.status}.`,
    };
  } catch {
    return {
      code: `HTTP_${res.status}`,
      message: `Server responded with status ${res.status}.`,
    };
  }
}

async function postWithHonestFallback<T>(
  endpoint: string,
  body: unknown,
  buildFallback: () => T
): Promise<T> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = (await res.json()) as T;
      updateStatus({
        mode: 'online-ai',
        aiConfigured: true,
        lastError: null,
        lastErrorCode: null,
      });
      return data;
    }

    const errInfo = await parseErrorResponse(res);

    if (errInfo.code === 'GEMINI_NOT_CONFIGURED') {
      updateStatus({
        mode: 'offline-demo',
        aiConfigured: false,
        lastError: null,
        lastErrorCode: 'GEMINI_NOT_CONFIGURED',
      });
      return buildFallback();
    }

    if (res.status === 400) {
      updateStatus({
        lastError: errInfo.message,
        lastErrorCode: errInfo.code,
      });
      return buildFallback();
    }

    // Real AI/backend error (invalid API key, rate limit, timeout, 5xx)
    updateStatus({
      mode: 'offline-demo',
      aiConfigured: errInfo.code !== 'GEMINI_INVALID_KEY',
      lastError: `${errInfo.message} Using offline study fallback for now.`,
      lastErrorCode: errInfo.code,
    });
    return buildFallback();
  } catch {
    updateStatus({
      mode: 'backend-unavailable',
      aiConfigured: false,
      lastError:
        'Cannot reach the MEDHIXA backend server. Running built-in offline study fallback until the server is available.',
      lastErrorCode: 'BACKEND_UNREACHABLE',
    });
    return buildFallback();
  }
}

export async function checkAiHealth(): Promise<ApiStatusSnapshot> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      updateStatus({
        mode: 'backend-unavailable',
        aiConfigured: false,
        lastError: `Backend health check failed (HTTP ${res.status}).`,
        lastErrorCode: `HTTP_${res.status}`,
      });
      return currentStatus;
    }

    const data = await res.json();
    const configured = Boolean(data?.aiConfigured);
    updateStatus({
      mode: configured ? 'online-ai' : 'offline-demo',
      aiConfigured: configured,
      lastError: null,
      lastErrorCode: configured ? null : 'GEMINI_NOT_CONFIGURED',
    });
    return currentStatus;
  } catch {
    updateStatus({
      mode: 'backend-unavailable',
      aiConfigured: false,
      lastError:
        'MEDHIXA backend server is currently unreachable. Start the server (npm run dev) to restore AI connectivity.',
      lastErrorCode: 'BACKEND_UNREACHABLE',
    });
    return currentStatus;
  }
}

export async function analyzeQuery(query: string): Promise<TopicAnalysis> {
  return postWithHonestFallback<TopicAnalysis>(
    '/api/analyze-query',
    { query },
    () => buildOfflineTopicAnalysis(query)
  );
}

export async function generateLesson(config: CustomizationConfig): Promise<LessonExperience> {
  return postWithHonestFallback<LessonExperience>(
    '/api/generate-lesson',
    { config },
    () => buildOfflineLessonExperience(config)
  );
}

export async function requestAdaptiveExplanation(params: {
  topic: string;
  mode: AdaptiveMode;
  language: Language;
  currentSceneTitle?: string;
  previousModes?: AdaptiveMode[];
}): Promise<AdaptiveExplanationResult> {
  return postWithHonestFallback<AdaptiveExplanationResult>(
    '/api/explain-differently',
    params,
    () => buildOfflineAdaptiveExplanation(params.topic, params.mode, params.language)
  );
}

export async function askDoubtAssistant(params: {
  question: string;
  topic: string;
  language: Language;
  currentScene?: string;
  lessonSummary?: string;
  history?: DoubtMessage[];
}): Promise<DoubtMessage> {
  return postWithHonestFallback<DoubtMessage>(
    '/api/doubt-assistant',
    params,
    () =>
      buildOfflineDoubtResponse(
        params.question,
        params.topic,
        params.language,
        params.currentScene
      )
  );
}

export async function translateTerminology(params: {
  input: string;
  language: Language;
  category: SubjectCategory;
}): Promise<TerminologyTranslationResult> {
  return postWithHonestFallback<TerminologyTranslationResult>(
    '/api/translate-terminology',
    params,
    () => buildOfflineTerminologyTranslation(params.input, params.language, params.category)
  );
}

export async function generateVisualDiagram(params: {
  topic: string;
  diagramType: DiagramType;
  language: Language;
}): Promise<DiagramBlueprint> {
  return postWithHonestFallback<DiagramBlueprint>(
    '/api/visual-diagram',
    params,
    () => buildOfflineDiagram(params.topic, params.diagramType)
  );
}

export async function synthesizeGeminiSpeech(
  text: string,
  language: Language
): Promise<{ audioBase64: string; mimeType: string; fallbackReason?: string } | { audioBase64: null; mimeType: null; fallbackReason: string }> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language }),
    });
    if (!res.ok) {
      const errInfo = await parseErrorResponse(res);
      return { audioBase64: null, mimeType: null, fallbackReason: errInfo.message };
    }
    const data = await res.json();
    if (data?.audioBase64) {
      return { audioBase64: data.audioBase64, mimeType: data.mimeType || 'audio/wav' };
    }
    return { audioBase64: null, mimeType: null, fallbackReason: 'TTS returned empty audio payload.' };
  } catch {
    return {
      audioBase64: null,
      mimeType: null,
      fallbackReason: 'Backend TTS endpoint is unreachable.',
    };
  }
}
