import { LearningDashboardData, StudentUser, StudyGroupSummary } from '../types/medhixa';

async function apiJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const authApi = {
  me: () => apiJson<{ user: StudentUser }>('/api/auth/me'),
  login: (email: string, password: string) =>
    apiJson<{ user: StudentUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    academicLevel?: string;
    preferredLanguage?: string;
  }) =>
    apiJson<{ user: StudentUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => apiJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload: Partial<StudentUser>) =>
    apiJson<{ user: StudentUser }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const learningApi = {
  getDashboard: () => apiJson<LearningDashboardData>('/api/learning/dashboard'),
  recordActivity: (activityType: string, topic: string, category = 'General', metadata: Record<string, unknown> = {}) =>
    apiJson<{ ok: boolean }>('/api/learning/activity', {
      method: 'POST',
      body: JSON.stringify({ activityType, topic, category, metadata }),
    }),
  submitQuiz: (payload: {
    concept: string;
    category: string;
    correctCount: number;
    totalCount: number;
    answers?: unknown[];
  }) =>
    apiJson<{ score: number; mastery: { masteryScore: number; status: string } }>('/api/learning/quiz-attempt', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  markNotificationsRead: () => apiJson<{ ok: boolean }>('/api/learning/notifications/read', { method: 'POST' }),
};

export const groupsApi = {
  list: () => apiJson<{ groups: StudyGroupSummary[] }>('/api/groups'),
  create: (payload: { name: string; description: string; subjects: string[]; objectives: string }) =>
    apiJson<{ id: string; inviteCode: string }>('/api/groups', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  join: (inviteCode: string) =>
    apiJson<{ id: string; name: string; alreadyMember: boolean }>('/api/groups/join', {
      method: 'POST',
      body: JSON.stringify({ inviteCode }),
    }),
  leave: (groupId: string) => apiJson<{ ok: boolean }>(`/api/groups/${groupId}/leave`, { method: 'POST' }),
  getDetail: (groupId: string) => apiJson<any>(`/api/groups/${groupId}`),
  postDiscussion: (groupId: string, message: string, topic = '') =>
    apiJson<{ id: string }>(`/api/groups/${groupId}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ message, topic }),
    }),
  createNote: (groupId: string, title: string, content: string, topic = '') =>
    apiJson<{ id: string }>(`/api/groups/${groupId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ title, content, topic }),
    }),
  deleteNote: (groupId: string, noteId: string) =>
    apiJson<{ ok: boolean }>(`/api/groups/${groupId}/notes/${noteId}`, { method: 'DELETE' }),
  createChallenge: (groupId: string, payload: { title: string; topic: string; description?: string; dueDate?: string }) =>
    apiJson<{ id: string }>(`/api/groups/${groupId}/challenges`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeChallenge: (groupId: string, challengeId: string) =>
    apiJson<{ ok: boolean; completedBy: string[] }>(
      `/api/groups/${groupId}/challenges/${challengeId}/complete`,
      { method: 'POST' }
    ),
  aiAssist: (groupId: string, prompt: string, mode: 'explain' | 'summarize' | 'quiz' | 'study_plan' = 'explain') =>
    apiJson<{ reply: string }>(`/api/groups/${groupId}/ai-assist`, {
      method: 'POST',
      body: JSON.stringify({ prompt, mode }),
    }),
};

export const youtubeApi = {
  search: (q: string) =>
    apiJson<{
      items: Array<{
        videoId: string;
        title: string;
        channelTitle: string;
        description: string;
        thumbnailUrl: string;
      }>;
    }>(`/api/youtube/search?q=${encodeURIComponent(q)}`),
};

export const adminApi = {
  getOverview: () => apiJson<any>('/api/admin/overview'),
  getStudents: () => apiJson<{ students: any[] }>('/api/admin/students'),
  setStudentStatus: (id: string, status: 'active' | 'suspended') =>
    apiJson<{ ok: boolean; status: string }>(`/api/admin/students/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getGroups: () => apiJson<{ groups: any[] }>('/api/admin/groups'),
  getDiscussions: () => apiJson<{ discussions: any[] }>('/api/admin/discussions'),
  deleteDiscussion: (id: string) => apiJson<{ deleted: boolean }>(`/api/admin/discussions/${id}`, { method: 'DELETE' }),
};

export const resourcesApi = {
  discover: (q: string) =>
    apiJson<{
      query: string;
      results: Array<{
        id: string;
        title: string;
        publisher: string;
        url: string;
        snippet: string;
        sourceType: string;
      }>;
    }>(`/api/resources/discover?q=${encodeURIComponent(q)}`),
};

export const videoApi = {
  status: () => apiJson<{ veoConfigured: boolean; geminiConfigured: boolean }>('/api/video/status'),
  generate: (payload: {
    subject: string;
    topic: string;
    language: string;
    level: string;
    duration: string;
    style: string;
  }) =>
    apiJson<{
      blueprint: {
        title: string;
        summary: string;
        scenes: Array<{
          sceneNumber: number;
          title: string;
          durationSeconds: number;
          narration: string;
          visualPrompt: string;
          keyTakeaway: string;
        }>;
      };
      videoProviderConfigured: boolean;
      videoUrl: string | null;
      providerMessage: string;
    }>('/api/video/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
