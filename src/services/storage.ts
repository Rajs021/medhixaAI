import {
  buildOfflineLessonExperience,
  DEFAULT_USER_SETTINGS,
  SUGGESTED_LEARNING_PATHS,
} from '../data/demoKnowledgeBase';
import {
  AppNotification,
  DownloadedPack,
  LearningPath,
  LessonExperience,
  PersonalNote,
  SavedVisual,
  UserSettings,
} from '../types/medhixa';

const STORAGE_KEYS = {
  lessons: 'medhixa_lessons_v1',
  downloads: 'medhixa_downloads_v1',
  visuals: 'medhixa_visuals_v1',
  paths: 'medhixa_paths_v1',
  settings: 'medhixa_settings_v1',
  notifications: 'medhixa_notifications_v1',
  studyMinutes: 'medhixa_study_minutes_v1',
  personalNotes: 'medhixa_personal_notes_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getInitialSeedLessons(): LessonExperience[] {
  const existing = safeRead<LessonExperience[] | null>(STORAGE_KEYS.lessons, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  return [];
}

export function saveLessons(lessons: LessonExperience[]): void {
  safeWrite(STORAGE_KEYS.lessons, lessons.slice(0, 25));
}

export function loadDownloads(): DownloadedPack[] {
  return safeRead<DownloadedPack[]>(STORAGE_KEYS.downloads, []);
}

export function saveDownloads(packs: DownloadedPack[]): void {
  safeWrite(STORAGE_KEYS.downloads, packs);
}

export function loadSavedVisuals(): SavedVisual[] {
  return safeRead<SavedVisual[]>(STORAGE_KEYS.visuals, []);
}

export function saveSavedVisuals(visuals: SavedVisual[]): void {
  safeWrite(STORAGE_KEYS.visuals, visuals);
}

export function loadLearningPaths(): LearningPath[] {
  return safeRead<LearningPath[]>(STORAGE_KEYS.paths, SUGGESTED_LEARNING_PATHS);
}

export function saveLearningPaths(paths: LearningPath[]): void {
  safeWrite(STORAGE_KEYS.paths, paths);
}

export function loadSettings(): UserSettings {
  return safeRead<UserSettings>(STORAGE_KEYS.settings, DEFAULT_USER_SETTINGS);
}

export function saveSettings(settings: UserSettings): void {
  safeWrite(STORAGE_KEYS.settings, settings);
}

export function loadNotifications(): AppNotification[] {
  return safeRead<AppNotification[]>(STORAGE_KEYS.notifications, [
    {
      id: 'notif-1',
      title: 'Welcome to MEDHIXA',
      detail: 'Try searching any concept or pasting confusing lecture terminology to decode it.',
      timestamp: 'Today',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Multilingual Mode Ready',
      detail: 'Switch between English, Telugu, and Hindi inside any AI Learning Workspace.',
      timestamp: 'Today',
      read: false,
    },
  ]);
}

export function saveNotifications(items: AppNotification[]): void {
  safeWrite(STORAGE_KEYS.notifications, items.slice(0, 15));
}

export function loadStudyMinutes(): number {
  return safeRead<number>(STORAGE_KEYS.studyMinutes, 48);
}

export function saveStudyMinutes(minutes: number): void {
  safeWrite(STORAGE_KEYS.studyMinutes, minutes);
}

export function loadPersonalNotes(): PersonalNote[] {
  const existing = safeRead<PersonalNote[] | null>(STORAGE_KEYS.personalNotes, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  const now = new Date().toISOString();
  const initial: PersonalNote[] = [
    {
      id: 'note-seed-1',
      topic: 'Deadlock in Operating Systems',
      title: '4 Coffman Conditions Memory Hook',
      content:
        'Mutual Exclusion + Hold & Wait + No Preemption + Circular Wait must ALL hold simultaneously for a deadlock to occur. Breaking even one breaks the deadlock.',
      createdAt: now,
      updatedAt: now,
    },
  ];
  safeWrite(STORAGE_KEYS.personalNotes, initial);
  return initial;
}

export function savePersonalNotes(notes: PersonalNote[]): void {
  safeWrite(STORAGE_KEYS.personalNotes, notes.slice(0, 100));
}

export function resetAllDemoData(): void {
  Object.values(STORAGE_KEYS).forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}
