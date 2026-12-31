import { GoogleGenAI } from '@google/genai';
import { db } from './db.ts';

export type ProviderId =
  | 'gemini'
  | 'openrouter'
  | 'huggingface'
  | 'groq'
  | 'together'
  | 'cerebras'
  | 'openai'
  | 'anthropic'
  | 'sarvam';

export type TaskCategory = 'reasoning' | 'multilingual' | 'code' | 'fast_qa' | 'video_script';

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  envKey: string;
  defaultModel: string;
  models: string[];
  capabilities: TaskCategory[];
  languages: string[];
  costTier: 'free' | 'low' | 'medium' | 'high';
  latencyTier: 'ultra-fast' | 'fast' | 'standard';
  baseUrl?: string;
}

export const PROVIDER_REGISTRY: ProviderDefinition[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    envKey: 'GEMINI_API_KEY',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
    capabilities: ['reasoning', 'multilingual', 'code', 'fast_qa', 'video_script'],
    languages: ['English', 'Telugu', 'Hindi', 'Tamil', 'Spanish', 'French'],
    costTier: 'low',
    latencyTier: 'fast',
  },
  {
    id: 'groq',
    name: 'Groq',
    envKey: 'GROQ_API_KEY',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
    capabilities: ['fast_qa', 'code', 'reasoning'],
    languages: ['English', 'Hindi'],
    costTier: 'low',
    latencyTier: 'ultra-fast',
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    envKey: 'OPENROUTER_API_KEY',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct',
    models: ['meta-llama/llama-3.3-70b-instruct', 'anthropic/claude-3.5-sonnet', 'google/gemini-2.0-flash-001'],
    capabilities: ['reasoning', 'code', 'multilingual', 'fast_qa', 'video_script'],
    languages: ['English', 'Telugu', 'Hindi'],
    costTier: 'medium',
    latencyTier: 'standard',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Inference',
    envKey: 'HUGGINGFACE_API_KEY',
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct',
    models: ['Qwen/Qwen2.5-72B-Instruct', 'mistralai/Mixtral-8x7B-Instruct-v0.1'],
    capabilities: ['reasoning', 'code', 'fast_qa'],
    languages: ['English'],
    costTier: 'free',
    latencyTier: 'standard',
    baseUrl: 'https://api-inference.huggingface.co/models',
  },
  {
    id: 'together',
    name: 'Together AI',
    envKey: 'TOGETHER_API_KEY',
    defaultModel: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    models: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'Qwen/Qwen2.5-Coder-32B-Instruct'],
    capabilities: ['reasoning', 'code', 'fast_qa'],
    languages: ['English'],
    costTier: 'low',
    latencyTier: 'fast',
    baseUrl: 'https://api.together.xyz/v1/chat/completions',
  },
  {
    id: 'cerebras',
    name: 'Cerebras',
    envKey: 'CEREBRAS_API_KEY',
    defaultModel: 'llama3.3-70b',
    models: ['llama3.3-70b', 'llama3.1-8b'],
    capabilities: ['fast_qa', 'code'],
    languages: ['English'],
    costTier: 'low',
    latencyTier: 'ultra-fast',
    baseUrl: 'https://api.cerebras.ai/v1/chat/completions',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    envKey: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o'],
    capabilities: ['reasoning', 'code', 'multilingual', 'fast_qa', 'video_script'],
    languages: ['English', 'Telugu', 'Hindi'],
    costTier: 'medium',
    latencyTier: 'fast',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    envKey: 'ANTHROPIC_API_KEY',
    defaultModel: 'claude-3-5-sonnet-latest',
    models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'],
    capabilities: ['reasoning', 'code', 'video_script'],
    languages: ['English'],
    costTier: 'high',
    latencyTier: 'standard',
    baseUrl: 'https://api.anthropic.com/v1/messages',
  },
  {
    id: 'sarvam',
    name: 'Sarvam AI',
    envKey: 'SARVAM_API_KEY',
    defaultModel: 'sarvam-m',
    models: ['sarvam-m'],
    capabilities: ['multilingual', 'fast_qa'],
    languages: ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'],
    costTier: 'low',
    latencyTier: 'fast',
    baseUrl: 'https://api.sarvam.ai/v1/chat/completions',
  },
];

function getApiKey(envKey: string): string | null {
  const raw = process.env[envKey]?.trim();
  if (!raw || raw.startsWith('MY_') || raw.startsWith('YOUR_') || raw === 'Api_Key') {
    return null;
  }
  return raw;
}

export function getProviderStatuses() {
  const rows = db.prepare('SELECT * FROM ai_provider_configs').all() as Array<{
    provider_id: string;
    enabled: number;
    selected_model: string;
    priority: number;
    usage_count: number;
    last_status: string;
    last_error: string;
  }>;
  const map = new Map(rows.map((r) => [r.provider_id, r]));

  return PROVIDER_REGISTRY.map((def, idx) => {
    const cfg = map.get(def.id);
    const configured = Boolean(getApiKey(def.envKey));
    return {
      id: def.id,
      name: def.name,
      envKey: def.envKey,
      configured,
      enabled: cfg ? Boolean(cfg.enabled) : true,
      selectedModel: cfg?.selected_model || def.defaultModel,
      availableModels: def.models,
      priority: cfg?.priority ?? (idx + 1) * 10,
      usageCount: cfg?.usage_count ?? 0,
      lastStatus: cfg?.last_status || (configured ? 'ready' : 'unconfigured'),
      lastError: cfg?.last_error || '',
      capabilities: def.capabilities,
      languages: def.languages,
      costTier: def.costTier,
      latencyTier: def.latencyTier,
    };
  }).sort((a, b) => a.priority - b.priority);
}

async function callProvider(
  providerId: ProviderId,
  model: string,
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const def = PROVIDER_REGISTRY.find((p) => p.id === providerId);
  if (!def) throw new Error(`Unknown provider: ${providerId}`);

  const apiKey = getApiKey(def.envKey);
  if (!apiKey) throw new Error(`${def.name} API key (${def.envKey}) is not configured.`);

  if (providerId === 'gemini') {
    const ai = new GoogleGenAI({ apiKey });
    const res = await ai.models.generateContent({
      model,
      contents: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
    });
    return res.text || '';
  }

  if (providerId === 'anthropic') {
    const res = await fetch(def.baseUrl!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: systemPrompt || 'You are MEDHIXA, an AI educational assistant.',
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
    const data = (await res.json()) as { content?: Array<{ text?: string }> };
    return data.content?.[0]?.text || '';
  }

  if (providerId === 'huggingface') {
    const res = await fetch(`${def.baseUrl}/${model}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        max_tokens: 1024,
      }),
    });
    if (!res.ok) throw new Error(`HuggingFace HTTP ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content || '';
  }

  // OpenAI-compatible endpoints (OpenRouter, Groq, Together, Cerebras, OpenAI, Sarvam)
  const res = await fetch(def.baseUrl!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`${def.name} HTTP ${res.status}`);
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content || '';
}

function recordProviderOutcome(providerId: string, ok: boolean, errorMsg = ''): void {
  db.prepare(
    `INSERT INTO ai_provider_configs (provider_id, usage_count, last_status, last_error, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(provider_id) DO UPDATE SET
       usage_count = usage_count + 1,
       last_status = excluded.last_status,
       last_error = excluded.last_error,
       updated_at = datetime('now')`
  ).run(providerId, 1, ok ? 'healthy' : 'error', errorMsg);
}

export async function routeAiTask(params: {
  prompt: string;
  systemPrompt?: string;
  taskCategory?: TaskCategory;
  language?: string;
  preferredProvider?: ProviderId;
  preferredModel?: string;
}): Promise<{ text: string; provider: ProviderId; model: string; fallbackUsed: boolean }> {
  const statuses = getProviderStatuses().filter((p) => p.configured && p.enabled);

  if (params.preferredProvider) {
    const target = statuses.find((p) => p.id === params.preferredProvider);
    if (!target) {
      throw new Error(`Requested provider "${params.preferredProvider}" is not configured or is disabled.`);
    }
    const model = params.preferredModel || target.selectedModel;
    try {
      const text = await callProvider(target.id, model, params.prompt, params.systemPrompt);
      recordProviderOutcome(target.id, true);
      return { text, provider: target.id, model, fallbackUsed: false };
    } catch (err) {
      recordProviderOutcome(target.id, false, err instanceof Error ? err.message : 'Request failed');
      throw err;
    }
  }

  // Intelligent routing by capability & language
  const candidates = statuses.filter((p) => {
    const capMatch = !params.taskCategory || p.capabilities.includes(params.taskCategory);
    const langMatch = !params.language || p.languages.includes(params.language);
    return capMatch && langMatch;
  });

  const ordered = candidates.length > 0 ? candidates : statuses;
  if (ordered.length === 0) {
    throw new Error('No AI providers are currently configured and enabled.');
  }

  let lastErr: unknown = null;
  for (let i = 0; i < ordered.length; i++) {
    const p = ordered[i];
    try {
      const text = await callProvider(p.id, p.selectedModel, params.prompt, params.systemPrompt);
      recordProviderOutcome(p.id, true);
      return { text, provider: p.id, model: p.selectedModel, fallbackUsed: i > 0 };
    } catch (err) {
      lastErr = err;
      recordProviderOutcome(p.id, false, err instanceof Error ? err.message : 'Failed');
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('All configured AI providers failed.');
}

export async function testProviderConnection(providerId: ProviderId): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const start = Date.now();
  const statuses = getProviderStatuses();
  const target = statuses.find((p) => p.id === providerId);
  if (!target) return { ok: false, latencyMs: 0, message: 'Unknown provider.' };
  if (!target.configured) return { ok: false, latencyMs: 0, message: `${target.envKey} is not set.` };

  try {
    await callProvider(providerId, target.selectedModel, 'Reply with OK.');
    const latencyMs = Date.now() - start;
    recordProviderOutcome(providerId, true);
    return { ok: true, latencyMs, message: `Connected to ${target.name} (${target.selectedModel}) in ${latencyMs}ms.` };
  } catch (err) {
    const latencyMs = Date.now() - start;
    const msg = err instanceof Error ? err.message : 'Connection test failed.';
    recordProviderOutcome(providerId, false, msg);
    return { ok: false, latencyMs, message: msg };
  }
}
