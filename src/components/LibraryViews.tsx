import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  FileJson,
  FileText,
  History,
  Play,
  Plus,
  RotateCcw,
  Route,
  Save,
  Settings,
  StickyNote,
  Trash2,
} from 'lucide-react';
import {
  AcademicLevel,
  ApiStatusSnapshot,
  DownloadedPack,
  Genre,
  Language,
  LearningPath,
  LessonExperience,
  PersonalNote,
  SavedVisual,
  TeachingStyle,
  UserSettings,
} from '../types/medhixa';
import { DiagramRenderer } from './DiagramRenderer';

export function exportLessonAsMarkdown(lesson: LessonExperience) {
  const lines: string[] = [
    `# ${lesson.title}`,
    `Category: ${lesson.category} | Language: ${lesson.config.language} | Level: ${lesson.config.academicLevel} | Genre: ${lesson.config.genre}`,
    '',
    '## Summary',
    lesson.summary,
    '',
    '## Learning Objectives',
    ...lesson.learningObjectives.map((o) => `- ${o}`),
    '',
    '## Key Terminology',
    ...lesson.terminology.map((t) => `- **${t.term}**: ${t.simpleMeaning} (${t.academicMeaning})`),
    '',
    '## Study Notes',
    ...lesson.notes.flatMap((n) => [`### ${n.heading}`, ...n.points.map((p) => `- ${p}`), n.formulaOrKeyRule ? `Formula: \`${n.formulaOrKeyRule}\`` : '', '']),
    '## Storyboard Scenes',
    ...lesson.scenes.map((s) => `### Scene ${s.sceneNumber}: ${s.title}\n${s.narration}\n`),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-medhixa-notes.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportLessonAsJson(lesson: LessonExperience) {
  const blob = new Blob([JSON.stringify(lesson, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-medhixa-pack.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export const MyLibraryView: React.FC<{
  lessons: LessonExperience[];
  savedVisuals: SavedVisual[];
  personalNotes: PersonalNote[];
  onCreateNote: (note: { lessonId?: string; topic: string; title: string; content: string }) => void;
  onUpdateNote: (id: string, updates: { title: string; content: string }) => void;
  onDeleteNote: (id: string) => void;
  onOpenLesson: (lesson: LessonExperience) => void;
  onDeleteSavedVisual: (id: string) => void;
  onExplore: () => void;
}> = ({
  lessons,
  savedVisuals,
  personalNotes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onOpenLesson,
  onDeleteSavedVisual,
  onExplore,
}) => {
  const savedLessons = lessons.filter((l) => l.saved);
  const [newTopic, setNewTopic] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4F46E5]">Personal Knowledge Vault</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1">My Library</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Saved AI learning workspaces, personal study notes, and bookmarked visual schematics.
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] cursor-pointer"
        >
          Explore New Concepts
        </button>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A]">Saved Lessons ({savedLessons.length})</h2>
        {savedLessons.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center">
            <BookOpen className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
            <p className="text-sm text-[#64748B]">No saved lessons yet. Open any AI Learning Workspace and click Save Lesson.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedLessons.map((lesson) => (
              <div key={lesson.id} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#4F46E5]">
                    {lesson.category} · {lesson.config.language}
                  </p>
                  <h3 className="text-base font-bold text-[#0F172A] mt-1">{lesson.title}</h3>
                  <p className="text-xs text-[#64748B] mt-2 line-clamp-3">{lesson.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Open Workspace
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A]">Personal Study Notes ({personalNotes.length})</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim() && !newContent.trim()) return;
            onCreateNote({
              topic: newTopic.trim() || 'General Study',
              title: newTitle.trim() || 'Study Note',
              content: newContent.trim() || newTitle.trim(),
            });
            setNewTopic('');
            setNewTitle('');
            setNewContent('');
          }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Note title..."
              className="px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Concept / Subject tag (e.g., Operating Systems)"
              className="px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
          <textarea
            rows={2}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Write your revision notes, key formulas, or memory hooks..."
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!newTitle.trim() && !newContent.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Study Note
            </button>
          </div>
        </form>

        {personalNotes.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center">
            <StickyNote className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
            <p className="text-sm text-[#64748B]">No personal notes saved yet. Add one above or inside any Workspace Notes tab.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personalNotes.map((note) => {
              const isEditing = editingId === note.id;
              return (
                <div key={note.id} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                      />
                      <textarea
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs text-[#64748B] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateNote(note.id, {
                              title: editTitle.trim() || note.title,
                              content: editContent.trim() || note.content,
                            });
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Save className="w-3 h-3" />
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-[#0D9488]">{note.topic}</p>
                          <h3 className="text-sm font-bold text-[#0F172A] mt-0.5">{note.title}</h3>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(note.id);
                              setEditTitle(note.title);
                              setEditContent(note.content);
                            }}
                            aria-label="Edit study note"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#4F46E5] hover:bg-[#EEF2FF] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label="Delete study note"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[#475569] whitespace-pre-wrap leading-relaxed">{note.content}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        Updated {new Date(note.updatedAt).toLocaleString()}
                      </p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A]">Saved Visuals ({savedVisuals.length})</h2>
        {savedVisuals.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center text-sm text-[#64748B]">
            Click &ldquo;Save Visual&rdquo; on any diagram inside the workspace to keep it here for quick revision.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {savedVisuals.map((v) => (
              <div key={v.id} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#0F172A]">{v.topic}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedVisual(v.id)}
                    className="text-xs text-[#64748B] hover:text-[#DC2626] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
                <DiagramRenderer diagram={v.diagram} compact />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export const RecentlyWatchedView: React.FC<{
  lessons: LessonExperience[];
  onOpenLesson: (lesson: LessonExperience) => void;
}> = ({ lessons, onOpenLesson }) => (
  <div className="space-y-6 pb-10">
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
      <p className="text-xs font-semibold text-[#0D9488]">Learning History</p>
      <h1 className="text-2xl font-bold text-[#0F172A] mt-1">Recently Watched</h1>
      <p className="text-sm text-[#64748B] mt-1">Resume any concept right where you left off.</p>
    </div>

    <div className="bg-white border border-[#E2E8F0] rounded-2xl divide-y divide-[#E2E8F0]">
      {lessons.map((lesson) => (
        <div key={lesson.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <History className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>{lesson.category}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.config.language}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.config.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {lesson.completedScenes?.length || 1}/{lesson.scenes.length} scenes viewed
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">{lesson.title}</h3>
            <p className="text-xs text-[#64748B]">{lesson.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenLesson(lesson)}
            className="px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] shrink-0 cursor-pointer"
          >
            Resume
          </button>
        </div>
      ))}
    </div>
  </div>
);

export const DownloadsView: React.FC<{
  downloads: DownloadedPack[];
  onRemoveDownload: (id: string) => void;
}> = ({ downloads, onRemoveDownload }) => (
  <div className="space-y-6 pb-10">
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
      <p className="text-xs font-semibold text-[#0D9488]">Offline Study Bundles</p>
      <h1 className="text-2xl font-bold text-[#0F172A] mt-1">Downloads</h1>
      <p className="text-sm text-[#64748B] mt-1">
        Downloadable Markdown study notes and structured JSON lesson bundles for offline revision. Note: Rendered MP4 video assembly requires server-side FFmpeg rendering and is separated from offline study packs.
      </p>
    </div>

    {downloads.length === 0 ? (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-2">
        <Download className="w-8 h-8 text-[#CBD5E1] mx-auto" />
        <p className="text-sm font-semibold text-[#0F172A]">No study packs downloaded yet</p>
        <p className="text-xs text-[#64748B]">Click &ldquo;Download Study Pack&rdquo; inside any AI Learning Workspace to save offline notes and flashcards.</p>
      </div>
    ) : (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl divide-y divide-[#E2E8F0]">
        {downloads.map((pack) => (
          <div key={pack.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#4F46E5] font-medium">
                {pack.category} · {pack.language} · {pack.format}
              </p>
              <h3 className="text-base font-bold text-[#0F172A] mt-0.5">{pack.title}</h3>
              <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                Saved {new Date(pack.downloadedAt).toLocaleDateString()} · {pack.sizeLabel}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportLessonAsMarkdown(pack.lessonSnapshot)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#4F46E5]" />
                Markdown (.md)
              </button>
              <button
                type="button"
                onClick={() => exportLessonAsJson(pack.lessonSnapshot)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#0D9488] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-[#0D9488]" />
                JSON Pack
              </button>
              <button
                type="button"
                onClick={() => onRemoveDownload(pack.id)}
                aria-label="Remove download"
                className="p-2 rounded-xl text-[#64748B] hover:text-[#DC2626] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const LearningPathsView: React.FC<{
  paths: LearningPath[];
  onToggleTopicDone: (pathId: string, topicTitle: string) => void;
  onStartTopic: (topicTitle: string) => void;
}> = ({ paths, onToggleTopicDone, onStartTopic }) => (
  <div className="space-y-6 pb-10">
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
      <p className="text-xs font-semibold text-[#4F46E5]">Structured Mastery Roadmaps</p>
      <h1 className="text-2xl font-bold text-[#0F172A] mt-1">Personalized Learning Paths</h1>
      <p className="text-sm text-[#64748B] mt-1">
        Step through ordered prerequisites into advanced concepts without getting lost.
      </p>
    </div>

    <div className="space-y-5">
      {paths.map((path) => {
        const completedCount = path.topics.filter((t) => t.completed).length;
        const pct = Math.round((completedCount / path.topics.length) * 100);
        return (
          <div key={path.id} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#0D9488]">
                  {path.category} · {path.audience}
                </p>
                <h2 className="text-lg font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                  <Route className="w-4 h-4 text-[#4F46E5]" />
                  {path.title}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">{path.description}</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-sm font-bold text-[#4F46E5]">{pct}% Complete</p>
                <p className="text-xs text-[#64748B]">
                  {completedCount} / {path.topics.length} modules
                </p>
              </div>
            </div>

            <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div className="h-full bg-[#4F46E5] transition-all" style={{ width: `${pct}%` }} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {path.topics.map((t, idx) => (
                <div
                  key={t.title}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                    t.completed ? 'bg-[#F0FDFA] border-[#99F6E4]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTopicDone(path.id, t.title)}
                    className="flex items-start gap-2.5 text-left cursor-pointer"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        t.completed ? 'text-[#0D9488]' : 'text-[#CBD5E1]'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#0F172A]">
                        {idx + 1}. {t.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {t.difficulty} · ~{t.estimatedMinutes} min
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartTopic(t.title)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#4F46E5] text-xs font-semibold text-[#4F46E5] shrink-0 cursor-pointer"
                  >
                    Learn
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const ProgressDashboardView: React.FC<{
  lessons: LessonExperience[];
  studyMinutes: number;
  downloadsCount: number;
  onOpenLesson: (lesson: LessonExperience) => void;
}> = ({ lessons, studyMinutes, downloadsCount, onOpenLesson }) => {
  const totalScenesViewed = lessons.reduce((acc, l) => acc + (l.completedScenes?.length || 0), 0);
  const masteredCards = lessons.reduce(
    (acc, l) => acc + l.flashcards.filter((f) => f.mastered).length,
    0
  );
  const quizScores = lessons.filter((l) => typeof l.quizScore === 'number');
  const avgQuiz = quizScores.length
    ? Math.round(quizScores.reduce((acc, l) => acc + (l.quizScore || 0), 0) / quizScores.length)
    : 0;

  // Subject breakdown
  const subjectCounts: Record<string, number> = {};
  lessons.forEach((l) => {
    subjectCounts[l.category] = (subjectCounts[l.category] || 0) + 1;
  });
  const maxSubject = Math.max(1, ...Object.values(subjectCounts));

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
        <p className="text-xs font-semibold text-[#4F46E5]">Learning Analytics</p>
        <h1 className="text-2xl font-bold text-[#0F172A] mt-1">Progress Dashboard</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Track concept mastery, quiz accuracy, active recall flashcards, and subject coverage.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Concepts Explored', value: String(lessons.length), note: `${totalScenesViewed} scenes completed` },
          { label: 'Quiz Accuracy', value: `${avgQuiz}%`, note: `${quizScores.length} quizzes graded` },
          { label: 'Flashcards Mastered', value: String(masteredCards), note: `${downloadsCount} offline packs` },
          { label: 'Focused Study Time', value: `${studyMinutes}m`, note: 'Active workspace time' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
            <p className="font-display text-3xl font-bold text-[#0F172A] mt-1 tabular-nums">
              {kpi.value}
            </p>
            <p className="text-xs text-[#4F46E5] mt-1">{kpi.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Distribution */}
        <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">Subject Coverage</h2>
          <div className="space-y-3">
            {Object.entries(subjectCounts).map(([cat, count]) => (
              <div key={cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0F172A]">{cat}</span>
                  <span className="text-[#64748B] tabular-nums">{count} lesson{count > 1 ? 's' : ''}</span>
                </div>
                <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#4F46E5] rounded-full"
                    style={{ width: `${Math.round((count / maxSubject) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Concept Mastery Table */}
        <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">Concept Breakdown</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {lessons.map((l) => (
              <div key={l.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(l)}
                    className="text-sm font-semibold text-[#0F172A] hover:text-[#4F46E5] truncate block cursor-pointer"
                  >
                    {l.title}
                  </button>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {l.config.language} · {l.completedScenes?.length || 1}/{l.scenes.length} scenes
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#0D9488] tabular-nums shrink-0">
                  {typeof l.quizScore === 'number' ? `${l.quizScore}% quiz` : 'In progress'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsView: React.FC<{
  settings: UserSettings;
  apiStatus: ApiStatusSnapshot;
  onRetryConnection: () => void;
  onSaveSettings: (next: UserSettings) => void;
  onResetDemoData: () => void;
}> = ({ settings, apiStatus, onRetryConnection, onSaveSettings, onResetDemoData }) => {
  const [form, setForm] = useState<UserSettings>(settings);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4F46E5]">Learner Preferences</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1 flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#4F46E5]" />
            Settings
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            AI Engine:{' '}
            {apiStatus.mode === 'online-ai'
              ? 'Online AI Mode (Connected to Gemini AI backend)'
              : apiStatus.mode === 'offline-demo'
              ? 'Offline Demo Mode (Backend reachable; set GEMINI_API_KEY in .env to enable live Gemini AI)'
              : 'Backend Unavailable Mode (Start Express backend server to reconnect)'}
          </p>
        </div>
        <button
          type="button"
          onClick={onRetryConnection}
          className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5] text-xs font-semibold text-[#0F172A] cursor-pointer"
        >
          Check Server Connection
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Learner Name</label>
            <input
              type="text"
              value={form.learnerName}
              onChange={(e) => setForm({ ...form, learnerName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Academic Track</label>
            <select
              value={form.learnerTrack}
              onChange={(e) => setForm({ ...form, learnerTrack: e.target.value as AcademicLevel })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {(['School', 'Diploma', 'Undergraduate', 'B.Tech', 'Medical', 'Advanced', 'General learner'] as AcademicLevel[]).map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Default Language</label>
            <select
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as Language })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              <option value="English">English</option>
              <option value="Telugu">Telugu</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Default Storytelling Genre</label>
            <select
              value={form.defaultGenre}
              onChange={(e) => setForm({ ...form, defaultGenre: e.target.value as Genre })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {(
                [
                  'Standard Educational',
                  'Thriller',
                  'Science Fiction',
                  'Action',
                  'Adventure',
                  'Historical',
                  'Comedy',
                  'Mystery',
                  'Documentary',
                  'Real-world Storytelling',
                ] as Genre[]
              ).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Default Teaching Style</label>
            <select
              value={form.defaultTeachingStyle}
              onChange={(e) => setForm({ ...form, defaultTeachingStyle: e.target.value as TeachingStyle })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {(
                [
                  'Simple explanation',
                  'Classroom style',
                  'Step-by-step',
                  'Visual explanation',
                  'Real-world analogy',
                  'Practical demonstration',
                  'Exam-oriented',
                  'Interview preparation',
                ] as TeachingStyle[]
              ).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Default Playback Speed</label>
            <select
              value={form.playbackSpeed}
              onChange={(e) => setForm({ ...form, playbackSpeed: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {[0.75, 1, 1.25, 1.5].map((s) => (
                <option key={s} value={s}>{s}x</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#64748B] hover:text-[#DC2626] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Local Study Data
          </button>

          <div className="flex items-center gap-3">
            {savedMsg && <span className="text-xs font-semibold text-[#0D9488]">Preferences saved</span>}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
