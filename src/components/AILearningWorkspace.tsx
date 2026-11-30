import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  FileText,
  HelpCircle,
  Layers,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../data/demoKnowledgeBase';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useVoicePlayback } from '../hooks/useVoicePlayback';
import {
  askDoubtAssistant,
  generateVisualDiagram,
  requestAdaptiveExplanation,
} from '../services/api';
import {
  AdaptiveExplanationResult,
  AdaptiveMode,
  DiagramBlueprint,
  DiagramType,
  DoubtMessage,
  Language,
  LessonExperience,
  PersonalNote,
} from '../types/medhixa';
import { ConceptMapView } from './ConceptMapView';
import { DiagramRenderer } from './DiagramRenderer';

interface AILearningWorkspaceProps {
  lesson: LessonExperience;
  playbackSpeedDefault: number;
  personalNotes: PersonalNote[];
  onCreateNote: (note: { lessonId?: string; topic: string; title: string; content: string }) => void;
  onUpdateNote: (id: string, updates: { title: string; content: string }) => void;
  onDeleteNote: (id: string) => void;
  onUpdateLesson: (updated: LessonExperience) => void;
  onSwitchLanguage: (lesson: LessonExperience, newLanguage: Language) => Promise<void>;
  onDownloadPack: (lesson: LessonExperience) => void;
  onSaveVisual: (topic: string, diagram: DiagramBlueprint) => void;
  onOpenTopicCustomization: (topicQuery: string) => void;
}

type WorkspaceTab = 'transcript' | 'notes' | 'quiz' | 'flashcards' | 'visuals' | 'map';

const ADAPTIVE_BUTTONS: { mode: AdaptiveMode; label: string }[] = [
  { mode: 'simpler', label: 'Explain more simply' },
  { mode: 'real-world', label: 'Give a real-world example' },
  { mode: 'step-by-step', label: 'Explain step-by-step' },
  { mode: 'analogy', label: 'Use a different analogy' },
  { mode: 'diagram', label: 'Explain with a diagram' },
  { mode: 'other-language', label: 'Explain in another language' },
  { mode: 'practical', label: 'Give a practical example' },
  { mode: 'beginner', label: 'Explain like I am a beginner' },
  { mode: 'exam', label: 'Explain for an exam' },
  { mode: 'interview', label: 'Explain for an interview' },
];

const SUGGESTED_DOUBTS = [
  'Explain this more simply',
  'Why does this happen?',
  'Give me a real-world example',
  'Explain the formula',
  'Explain in Telugu',
  'Explain in Hindi',
  'Give me a diagram',
  'What should I learn before this?',
  'Give me interview questions',
];

export const AILearningWorkspace: React.FC<AILearningWorkspaceProps> = ({
  lesson,
  playbackSpeedDefault,
  personalNotes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onUpdateLesson,
  onSwitchLanguage,
  onDownloadPack,
  onSaveVisual,
  onOpenTopicCustomization,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedInScene, setElapsedInScene] = useState(0);
  const [speed, setSpeed] = useState(playbackSpeedDefault || 1);
  const [volume, setVolume] = useState(0.9);
  const [muted, setMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [viewVisualMode, setViewVisualMode] = useState<'diagram' | 'illustration'>('diagram');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('transcript');
  const [isSwitchingLang, setIsSwitchingLang] = useState(false);

  // Adaptive Explanation state
  const [adaptiveResults, setAdaptiveResults] = useState<AdaptiveExplanationResult[]>([]);
  const [isAdaptiveLoading, setIsAdaptiveLoading] = useState(false);
  const [adaptiveLangChoice, setAdaptiveLangChoice] = useState<Language>(
    lesson.config.language === 'English' ? 'Telugu' : 'English'
  );

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Flashcards state
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  // Visual Concept Mode state
  const [visualType, setVisualType] = useState<DiagramType>('flowchart');
  const [customDiagram, setCustomDiagram] = useState<DiagramBlueprint | null>(null);
  const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);

  // Doubt Assistant state
  const [doubtMessages, setDoubtMessages] = useState<DoubtMessage[]>([
    {
      id: 'welcome-doubt',
      role: 'assistant',
      content: `Hi! I am your MEDHIXA Doubt Assistant for "${lesson.title}". Ask anything about the current scene, a tricky formula, or ask me to explain in English, Telugu, or Hindi.`,
      timestamp: 'Now',
      suggestedFollowUps: ['Explain this more simply', 'Give me a real-world example'],
    },
  ]);
  const [doubtInput, setDoubtInput] = useState('');
  const [isDoubtLoading, setIsDoubtLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Personal study notes state
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteTitle, setEditNoteTitle] = useState('');
  const [editNoteContent, setEditNoteContent] = useState('');

  const playerRef = useRef<HTMLDivElement | null>(null);
  const voice = useVoicePlayback();
  const speech = useSpeechRecognition(lesson.config.language);

  const currentScene = lesson.scenes[sceneIdx] || lesson.scenes[0];
  const totalScenes = lesson.scenes.length;

  // Reset workspace state when switching to a different lesson ID
  useEffect(() => {
    setSceneIdx(0);
    setElapsedInScene(0);
    setIsPlaying(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAdaptiveResults([]);
    setCustomDiagram(null);
    voice.stop();
    setDoubtMessages([
      {
        id: `welcome-${lesson.id}`,
        role: 'assistant',
        content: `Ready to help with "${lesson.title}" (${lesson.config.language}). Ask about any scene or terminology!`,
        timestamp: 'Now',
        suggestedFollowUps: ['Explain this more simply', 'What should I learn before this?'],
      },
    ]);
  }, [lesson.id]);

  // Simulated scene timeline playback
  useEffect(() => {
    if (!isPlaying || !currentScene) return;
    const interval = setInterval(() => {
      setElapsedInScene((prev) => {
        const next = prev + 0.5 * speed;
        if (next >= currentScene.durationSeconds) {
          if (sceneIdx < totalScenes - 1) {
            const nextIdx = sceneIdx + 1;
            setSceneIdx(nextIdx);
            const completed = new Set(lesson.completedScenes || [1]);
            completed.add(nextIdx + 1);
            onUpdateLesson({ ...lesson, completedScenes: Array.from(completed) });
            return 0;
          } else {
            setIsPlaying(false);
            return currentScene.durationSeconds;
          }
        }
        return next;
      });
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying, speed, sceneIdx, totalScenes, currentScene, lesson, onUpdateLesson]);

  const handleSelectScene = (idx: number) => {
    setSceneIdx(idx);
    setElapsedInScene(0);
    voice.stop();
    const completed = new Set(lesson.completedScenes || [1]);
    completed.add(idx + 1);
    onUpdateLesson({ ...lesson, completedScenes: Array.from(completed) });
  };

  const handlePlayVoiceForScene = async () => {
    if (voice.isSpeaking) {
      voice.stop();
      return;
    }
    if (!currentScene) return;
    await voice.speak(currentScene.narration, lesson.config.language, speed, muted ? 0 : volume);
    onUpdateLesson({
      ...lesson,
      audioStatus: voice.engineUsed === 'gemini-tts' ? 'gemini-tts-ready' : 'browser-speech',
    });
  };

  const handleToggleFullscreen = async () => {
    if (!playerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await playerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleLanguageChange = async (lang: Language) => {
    if (lang === lesson.config.language || isSwitchingLang) return;
    voice.stop();
    setIsPlaying(false);
    setIsSwitchingLang(true);
    await onSwitchLanguage(lesson, lang);
    setIsSwitchingLang(false);
  };

  const handleAdaptiveClick = async (mode: AdaptiveMode) => {
    if (isAdaptiveLoading) return;
    setIsAdaptiveLoading(true);
    const targetLang = mode === 'other-language' ? adaptiveLangChoice : lesson.config.language;
    const res = await requestAdaptiveExplanation({
      topic: lesson.title,
      mode,
      language: targetLang,
      currentSceneTitle: currentScene?.title,
      previousModes: adaptiveResults.map((r) => r.mode),
    });
    setAdaptiveResults((prev) => [res, ...prev]);
    setIsAdaptiveLoading(false);
  };

  const handleSendDoubt = async (textOverride?: string) => {
    const q = (textOverride ?? doubtInput).trim();
    if (!q || isDoubtLoading) return;
    if (!textOverride) setDoubtInput('');

    const userMsg: DoubtMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sceneContext: currentScene?.title,
    };
    const nextHistory = [...doubtMessages, userMsg];
    setDoubtMessages(nextHistory);
    setIsDoubtLoading(true);

    const reply = await askDoubtAssistant({
      question: q,
      topic: lesson.title,
      language: lesson.config.language,
      currentScene: currentScene ? `Scene ${currentScene.sceneNumber}: ${currentScene.title} — ${currentScene.narration}` : undefined,
      lessonSummary: lesson.summary,
      history: nextHistory,
    });
    setDoubtMessages((prev) => [...prev, reply]);
    setIsDoubtLoading(false);
  };

  const handleSubmitQuiz = () => {
    if (lesson.quiz.length === 0) return;
    let correct = 0;
    lesson.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    });
    const score = Math.round((correct / lesson.quiz.length) * 100);
    setQuizSubmitted(true);
    onUpdateLesson({ ...lesson, quizScore: score });
  };

  const handleGenerateCustomDiagram = async (type: DiagramType) => {
    setVisualType(type);
    setIsGeneratingDiagram(true);
    const diagram = await generateVisualDiagram({
      topic: lesson.title,
      diagramType: type,
      language: lesson.config.language,
    });
    setCustomDiagram(diagram);
    setIsGeneratingDiagram(false);
  };

  const toggleFlashcardMastered = (cardId: string) => {
    const updatedCards = lesson.flashcards.map((c) =>
      c.id === cardId ? { ...c, mastered: !c.mastered } : c
    );
    onUpdateLesson({ ...lesson, flashcards: updatedCards });
  };

  const sceneProgressPct = currentScene
    ? Math.min(100, Math.round((elapsedInScene / Math.max(1, currentScene.durationSeconds)) * 100))
    : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Workspace Header & Live Controls */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#4F46E5]">{lesson.category}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.config.genre}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.config.academicLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.config.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.sourceMode === 'gemini-ai' ? 'Generated with Gemini AI' : 'Built-in Study Engine'}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">{lesson.title}</h1>
          <p className="text-sm text-[#475569]">{lesson.summary}</p>
        </div>

        {/* Live Language Switcher + Save & Download Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-1">
            {(['English', 'Telugu', 'Hindi'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                disabled={isSwitchingLang}
                onClick={() => handleLanguageChange(lang)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  lesson.config.language === lang
                    ? 'bg-white text-[#4F46E5] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onUpdateLesson({ ...lesson, saved: !lesson.saved })}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              lesson.saved
                ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {lesson.saved ? 'Saved' : 'Save Lesson'}
          </button>

          <button
            type="button"
            onClick={() => onDownloadPack(lesson)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Study Pack
          </button>
        </div>
      </div>

      {/* Honest Audio / Language Switch Banner */}
      {lesson.audioStatus === 'stale-after-language-switch' && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3 text-xs text-[#92400E] flex items-center justify-between gap-3">
          <span>
            Text, notes, and storyboard switched to <strong>{lesson.config.language}</strong>. Voice audio has not been regenerated yet—click <strong>Narrate Scene</strong> in the player to synthesize {lesson.config.language} speech.
          </span>
        </div>
      )}

      {/* Main Two-Column Workspace: Left Player + Tabs (8 cols) | Right Contextual Doubt Assistant (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Interactive Scene-Based Learning Player */}
          <div
            ref={playerRef}
            className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden"
          >
            {/* Player Top Notice (Honest Prototype Transparency) */}
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#475569]">
                <Layers className="w-3.5 h-3.5 text-[#4F46E5]" />
                <span>
                  <strong>Interactive Scene Storyboard Player</strong> · Simulated timeline & visual schematics (not a pre-rendered MP4)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewVisualMode('diagram')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    viewVisualMode === 'diagram'
                      ? 'bg-[#EEF2FF] text-[#4F46E5]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Interactive Diagram
                </button>
                <button
                  type="button"
                  onClick={() => setViewVisualMode('illustration')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    viewVisualMode === 'illustration'
                      ? 'bg-[#EEF2FF] text-[#4F46E5]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Illustrative Preview
                </button>
              </div>
            </div>

            {/* Active Scene Stage */}
            {currentScene && (
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#4F46E5] tabular-nums">
                      Scene {currentScene.sceneNumber} of {totalScenes} · {currentScene.educationalPurpose}
                    </p>
                    <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">{currentScene.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs text-[#64748B]">
                    {currentScene.keyTerminology.map((term) => (
                      <span
                        key={term}
                        className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] font-medium"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Visual Canvas */}
                {viewVisualMode === 'diagram' ? (
                  <DiagramRenderer
                    diagram={currentScene.diagram}
                    onSaveVisual={(d) => onSaveVisual(lesson.title, d)}
                    compact
                  />
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] h-64 sm:h-72">
                    <img
                      src={currentScene.imageAsset || ASSETS.studio}
                      alt={currentScene.visualDescription}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex flex-col justify-end p-4">
                      <span className="text-[11px] font-medium text-slate-200">
                        Illustrative Scene Preview · {lesson.config.genre}
                      </span>
                      <p className="text-sm font-medium text-white mt-0.5">
                        {currentScene.visualDescription}
                      </p>
                    </div>
                  </div>
                )}

                {/* Subtitles / Narration Box */}
                {showSubtitles && (
                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-xs font-semibold text-[#64748B] mb-1">
                      Narration & Subtitles ({lesson.config.language})
                    </p>
                    <p className="text-sm text-[#0F172A] leading-relaxed">{currentScene.subtitle}</p>
                  </div>
                )}

                {/* Timeline Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#4F46E5] transition-all duration-300"
                      style={{ width: `${sceneProgressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                    <span>
                      {Math.floor(elapsedInScene)}s / {currentScene.durationSeconds}s
                    </span>
                    <span>
                      Scene completion: {lesson.completedScenes?.length || 1}/{totalScenes}
                    </span>
                  </div>
                </div>

                {/* Playback Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={sceneIdx === 0}
                      onClick={() => handleSelectScene(Math.max(0, sceneIdx - 1))}
                      aria-label="Previous scene"
                      className="p-2 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition-colors cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {isPlaying ? 'Pause' : 'Play Scene'}
                    </button>

                    <button
                      type="button"
                      disabled={sceneIdx >= totalScenes - 1}
                      onClick={() => handleSelectScene(Math.min(totalScenes - 1, sceneIdx + 1))}
                      aria-label="Next scene"
                      className="p-2 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handlePlayVoiceForScene}
                      disabled={voice.isLoadingAudio}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        voice.isSpeaking
                          ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0D9488]'
                          : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#0D9488]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {voice.isLoadingAudio
                        ? 'Synthesizing...'
                        : voice.isSpeaking
                        ? 'Stop Voice'
                        : 'Narrate Scene'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {/* Speed selector */}
                    <select
                      aria-label="Playback speed"
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-medium tabular-nums cursor-pointer"
                    >
                      {[0.75, 1, 1.25, 1.5].map((s) => (
                        <option key={s} value={s}>
                          {s}x
                        </option>
                      ))}
                    </select>

                    {/* Volume control */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        aria-label={muted ? 'Unmute' : 'Mute'}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={muted ? 0 : volume}
                        onChange={(e) => {
                          setMuted(false);
                          setVolume(Number(e.target.value));
                        }}
                        aria-label="Volume"
                        className="w-16 accent-[#4F46E5] cursor-pointer"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSubtitles((s) => !s)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        showSubtitles
                          ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                          : 'border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      CC
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      aria-label="Toggle fullscreen"
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {voice.statusNote && (
                  <p className="text-[11px] text-[#0D9488]">{voice.statusNote}</p>
                )}

                {/* Scene Navigation Strip */}
                <div className="pt-2">
                  <p className="text-xs font-semibold text-[#64748B] mb-2">Scene Navigation</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {lesson.scenes.map((sc, idx) => {
                      const active = idx === sceneIdx;
                      const done = lesson.completedScenes?.includes(sc.sceneNumber);
                      return (
                        <button
                          key={sc.sceneNumber}
                          type="button"
                          onClick={() => handleSelectScene(idx)}
                          className={`px-3 py-2 rounded-xl border text-left shrink-0 w-44 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EEF2FF] border-[#4F46E5]'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className={active ? 'text-[#4F46E5]' : 'text-[#64748B]'}>
                              Scene {sc.sceneNumber}
                            </span>
                            {done && <Check className="w-3 h-3 text-[#0D9488]" />}
                          </div>
                          <p className="text-xs font-semibold text-[#0F172A] truncate mt-0.5">
                            {sc.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Adaptive Explanation Engine: "Explain it differently" */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#4F46E5]" />
                  Explain It Differently
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Didn&apos;t click on the first try? Switch the teaching angle immediately without leaving {lesson.title}.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#64748B]">Switch language target:</span>
                <select
                  value={adaptiveLangChoice}
                  onChange={(e) => setAdaptiveLangChoice(e.target.value as Language)}
                  aria-label="Adaptive explanation language"
                  className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-medium"
                >
                  <option value="English">English</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {ADAPTIVE_BUTTONS.map((btn) => (
                <button
                  key={btn.mode}
                  type="button"
                  disabled={isAdaptiveLoading}
                  onClick={() => handleAdaptiveClick(btn.mode)}
                  className="px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:border-[#4F46E5] hover:text-[#4F46E5] text-xs font-medium text-[#334155] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {isAdaptiveLoading && (
              <p className="text-xs text-[#4F46E5] font-medium">
                Crafting a fresh explanation angle for {lesson.title}...
              </p>
            )}

            {adaptiveResults.length > 0 && (
              <div className="space-y-3 pt-2">
                {adaptiveResults.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#0F172A]">{res.headline}</h4>
                      <span className="text-[11px] font-medium text-[#4F46E5]">
                        {res.language} · {res.sourceMode === 'gemini-ai' ? 'Gemini AI' : 'Offline Tutor'}
                      </span>
                    </div>
                    <p className="text-sm text-[#334155] leading-relaxed">{res.explanation}</p>
                    <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#475569]">
                      <span className="font-semibold text-[#0F172A]">Analogy / Example: </span>
                      {res.analogyOrExample}
                    </div>
                    {res.steps.length > 0 && (
                      <ol className="list-decimal list-inside space-y-1 text-xs text-[#334155]">
                        {res.steps.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ol>
                    )}
                    {res.diagram && (
                      <DiagramRenderer
                        diagram={res.diagram}
                        onSaveVisual={(d) => onSaveVisual(lesson.title, d)}
                        compact
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Study Tabs: Transcript & Story | Notes | Quiz | Flashcards | Visual Concept Mode | Concept Map */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="px-4 pt-3 border-b border-[#E2E8F0] flex items-center gap-1 overflow-x-auto bg-[#F8FAFC]">
              {(
                [
                  { id: 'transcript', label: 'Transcript & Glossary' },
                  { id: 'notes', label: 'Notes' },
                  { id: 'quiz', label: `Quiz (${lesson.quiz.length})` },
                  { id: 'flashcards', label: `Flashcards (${lesson.flashcards.length})` },
                  { id: 'visuals', label: 'Visual Concept Mode' },
                  { id: 'map', label: 'Concept Map' },
                ] as { id: WorkspaceTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white border-[#4F46E5] text-[#4F46E5]'
                      : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === 'transcript' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">
                      {lesson.config.genre} Story Framing
                    </h3>
                    <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">{lesson.genreStory}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <h4 className="text-xs font-bold text-[#0F172A] mb-2">Learning Objectives</h4>
                      <ul className="space-y-1.5 text-xs text-[#475569] list-disc list-inside">
                        {lesson.learningObjectives.map((obj, idx) => (
                          <li key={idx}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                      <h4 className="text-xs font-bold text-[#92400E] mb-2">Common Misconceptions</h4>
                      <ul className="space-y-1.5 text-xs text-[#78350F] list-disc list-inside">
                        {lesson.commonMisconceptions.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bilingual Glossary */}
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-3">
                      Key Terminology & Bilingual Glossary
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {lesson.terminology.map((item) => (
                        <div key={item.term} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5">
                          <h4 className="text-sm font-bold text-[#4F46E5]">{item.term}</h4>
                          <p className="text-xs text-[#0F172A]">
                            <span className="font-semibold">Simple:</span> {item.simpleMeaning}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            <span className="font-semibold">Academic:</span> {item.academicMeaning}
                          </p>
                          {lesson.config.language !== 'English' && (
                            <p className="text-xs text-[#0D9488] pt-1 border-t border-[#E2E8F0]">
                              <span className="font-semibold">{lesson.config.language}:</span> {item.nativeExplanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full Scene Script */}
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-3">Full Narration Script</h3>
                    <div className="space-y-3">
                      {lesson.scenes.map((sc) => (
                        <button
                          key={sc.sceneNumber}
                          type="button"
                          onClick={() => handleSelectScene(sc.sceneNumber - 1)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            sceneIdx === sc.sceneNumber - 1
                              ? 'bg-[#EEF2FF] border-[#4F46E5]'
                              : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#4F46E5]">
                            Scene {sc.sceneNumber} · {sc.title}
                          </p>
                          <p className="text-sm text-[#334155] mt-1">{sc.narration}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#4F46E5]" />
                      Structured Study Notes
                    </h3>
                    <button
                      type="button"
                      onClick={() => onDownloadPack(lesson)}
                      className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                    >
                      Export Markdown Pack
                    </button>
                  </div>

                  {lesson.notes.map((sec, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                      <h4 className="text-sm font-bold text-[#0F172A]">{sec.heading}</h4>
                      <ul className="list-disc list-inside space-y-1.5 text-sm text-[#334155]">
                        {sec.points.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                      {sec.formulaOrKeyRule && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] font-mono text-xs text-[#4F46E5]">
                          {sec.formulaOrKeyRule}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-[#E2E8F0]">
                      <h4 className="text-xs font-bold text-[#0F172A] mb-2">Memorable Analogies</h4>
                      <ul className="space-y-2 text-xs text-[#475569]">
                        {lesson.analogies.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-xl border border-[#E2E8F0]">
                      <h4 className="text-xs font-bold text-[#0F172A] mb-2">Real-World Applications</h4>
                      <ul className="space-y-2 text-xs text-[#475569] list-disc list-inside">
                        {lesson.realWorldApplications.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Personal Study Notes CRUD */}
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-[#0F172A]">
                        My Personal Study Notes ({personalNotes.filter((n) => n.lessonId === lesson.id || n.topic === lesson.title).length})
                      </h4>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Write, edit, and save your own key takeaways for {lesson.title}. Synced to My Library.
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newNoteTitle.trim() && !newNoteContent.trim()) return;
                        onCreateNote({
                          lessonId: lesson.id,
                          topic: lesson.title,
                          title: newNoteTitle.trim() || `${lesson.title} Note`,
                          content: newNoteContent.trim() || newNoteTitle.trim(),
                        });
                        setNewNoteTitle('');
                        setNewNoteContent('');
                      }}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                    >
                      <input
                        type="text"
                        value={newNoteTitle}
                        onChange={(e) => setNewNoteTitle(e.target.value)}
                        placeholder="Note title (e.g., Exam formula or key takeaway)..."
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#4F46E5]"
                      />
                      <textarea
                        rows={2}
                        value={newNoteContent}
                        onChange={(e) => setNewNoteContent(e.target.value)}
                        placeholder="Write your personal explanation, mnemonic, or summary..."
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#4F46E5]"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={!newNoteTitle.trim() && !newNoteContent.trim()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Save Note
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2.5">
                      {personalNotes
                        .filter((n) => n.lessonId === lesson.id || n.topic === lesson.title)
                        .map((note) => {
                          const isEditing = editingNoteId === note.id;
                          return (
                            <div key={note.id} className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-2">
                              {isEditing ? (
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={editNoteTitle}
                                    onChange={(e) => setEditNoteTitle(e.target.value)}
                                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                                  />
                                  <textarea
                                    rows={3}
                                    value={editNoteContent}
                                    onChange={(e) => setEditNoteContent(e.target.value)}
                                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                                  />
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingNoteId(null)}
                                      className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs text-[#64748B] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onUpdateNote(note.id, {
                                          title: editNoteTitle.trim() || note.title,
                                          content: editNoteContent.trim() || note.content,
                                        });
                                        setEditingNoteId(null);
                                      }}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-semibold cursor-pointer"
                                    >
                                      <Save className="w-3 h-3" />
                                      Update
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <h5 className="text-xs font-bold text-[#0F172A]">{note.title}</h5>
                                      <p className="text-[11px] text-[#64748B]">
                                        Updated {new Date(note.updatedAt).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingNoteId(note.id);
                                          setEditNoteTitle(note.title);
                                          setEditNoteContent(note.content);
                                        }}
                                        aria-label="Edit note"
                                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#4F46E5] hover:bg-[#EEF2FF] cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onDeleteNote(note.id)}
                                        aria-label="Delete note"
                                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-xs text-[#334155] whitespace-pre-wrap leading-relaxed">
                                    {note.content}
                                  </p>
                                </>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">Concept Check Quiz</h3>
                      <p className="text-xs text-[#64748B]">Verify your understanding and update your progress analytics.</p>
                    </div>
                    {quizSubmitted && typeof lesson.quizScore === 'number' && (
                      <span className="text-sm font-bold text-[#0D9488] tabular-nums">
                        Score: {lesson.quizScore}%
                      </span>
                    )}
                  </div>

                  <div className="space-y-4">
                    {lesson.quiz.map((q, qIdx) => {
                      const chosen = quizAnswers[q.id];
                      return (
                        <div key={q.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {qIdx + 1}. {q.question}
                          </p>
                          <div className="space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = chosen === optIdx;
                              const isCorrect = optIdx === q.correctIndex;
                              let cls = 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#4F46E5]';
                              if (quizSubmitted) {
                                if (isCorrect) cls = 'bg-[#F0FDF4] border-[#16A34A] text-[#14532D]';
                                else if (isSelected) cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#7F1D1D]';
                              } else if (isSelected) {
                                cls = 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={quizSubmitted}
                                  onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {quizSubmitted && (
                            <p className="text-xs text-[#475569] pt-2 border-t border-[#E2E8F0]">
                              <span className="font-semibold text-[#0F172A]">Explanation:</span> {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] cursor-pointer"
                      >
                        Check Answers
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retake Quiz
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'flashcards' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0F172A]">Active Recall Flashcards</h3>
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {lesson.flashcards.filter((f) => f.mastered).length}/{lesson.flashcards.length} mastered
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {lesson.flashcards.map((card) => {
                      const flipped = flippedCardId === card.id;
                      return (
                        <div
                          key={card.id}
                          className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 min-h-[180px] transition-colors ${
                            flipped
                              ? 'bg-[#EEF2FF] border-[#4F46E5]'
                              : 'bg-[#F8FAFC] border-[#E2E8F0]'
                          }`}
                        >
                          <div
                            onClick={() => setFlippedCardId(flipped ? null : card.id)}
                            className="cursor-pointer space-y-2"
                          >
                            <p className="text-[11px] font-semibold text-[#4F46E5]">
                              {flipped ? 'Answer' : 'Prompt (click to reveal)'}
                            </p>
                            <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                              {flipped ? card.back : card.front}
                            </p>
                            {!flipped && card.hint && (
                              <p className="text-xs text-[#64748B]">Hint: {card.hint}</p>
                            )}
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                            <button
                              type="button"
                              onClick={() => setFlippedCardId(flipped ? null : card.id)}
                              className="text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer"
                            >
                              {flipped ? 'Show Prompt' : 'Reveal Answer'}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFlashcardMastered(card.id)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                                card.mastered ? 'text-[#0D9488]' : 'text-[#64748B] hover:text-[#0F172A]'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {card.mastered ? 'Mastered' : 'Mark Mastered'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'visuals' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">Visual Concept Mode</h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Generate dedicated flowcharts, mind maps, process diagrams, timelines, or system schematics for {lesson.title}.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { type: 'flowchart', label: 'Flowchart' },
                        { type: 'process', label: 'Process Diagram' },
                        { type: 'mindmap', label: 'Mind Map' },
                        { type: 'system', label: 'System Diagram' },
                        { type: 'timeline', label: 'Timeline' },
                        { type: 'graph', label: 'Comparison Graph' },
                      ] as { type: DiagramType; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.type}
                        type="button"
                        disabled={isGeneratingDiagram}
                        onClick={() => handleGenerateCustomDiagram(opt.type)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          visualType === opt.type && customDiagram
                            ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#4F46E5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {isGeneratingDiagram ? (
                    <div className="p-8 text-center text-sm text-[#64748B] border border-[#E2E8F0] rounded-xl">
                      Generating {visualType} blueprint for {lesson.title}...
                    </div>
                  ) : (
                    <DiagramRenderer
                      diagram={customDiagram || currentScene.diagram}
                      onSaveVisual={(d) => onSaveVisual(lesson.title, d)}
                    />
                  )}
                </div>
              )}

              {activeTab === 'map' && (
                <ConceptMapView
                  lesson={lesson}
                  onSelectTopic={onOpenTopicCustomization}
                  onSearchNewTopic={onOpenTopicCustomization}
                />
              )}
            </div>
          </section>
        </div>

        {/* Right Docked Contextual AI Doubt Assistant */}
        <aside className="xl:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col xl:sticky xl:top-20 max-h-[760px]">
          <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#4F46E5]" />
                Contextual Doubt Assistant
              </h3>
              <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                Aware of Scene {currentScene?.sceneNumber}: {currentScene?.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDoubtMessages([])}
              title="Clear conversation"
              aria-label="Clear doubt chat"
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Suggested Prompts */}
          <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex gap-1.5 overflow-x-auto">
            {SUGGESTED_DOUBTS.slice(0, 6).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSendDoubt(prompt)}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#334155] hover:border-[#4F46E5] hover:text-[#4F46E5] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[280px]">
            {doubtMessages.length === 0 && (
              <div className="text-center py-8 space-y-2">
                <HelpCircle className="w-7 h-7 text-[#94A3B8] mx-auto" />
                <p className="text-xs text-[#64748B]">
                  Ask any doubt about {lesson.title}. No question is too basic!
                </p>
              </div>
            )}

            {doubtMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3.5 rounded-xl text-xs leading-relaxed space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-[#4F46E5] text-white ml-6'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] mr-2'
                }`}
              >
                <div className="flex items-center justify-between gap-2 opacity-75 text-[10px]">
                  <span>{msg.role === 'user' ? 'You' : 'MEDHIXA Tutor'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.medicalNotice && (
                  <p className="text-[11px] text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1.5 rounded-lg flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {msg.medicalNotice}
                  </p>
                )}
                {msg.role === 'assistant' && (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(msg.content);
                        setCopiedId(msg.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#4F46E5] cursor-pointer"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedId === msg.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            ))}

            {isDoubtLoading && (
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                Thinking through your question...
              </div>
            )}
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendDoubt();
            }}
            className="p-3 border-t border-[#E2E8F0] space-y-2"
          >
            {speech.error && (
              <p className="text-[11px] text-[#B45309] bg-[#FFFBEB] px-2.5 py-1 rounded-lg">
                {speech.error}
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={doubtInput}
                onChange={(e) => setDoubtInput(e.target.value)}
                placeholder="Ask a doubt about this scene..."
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
              />
              <button
                type="button"
                onClick={() => {
                  if (speech.isListening) speech.stopListening();
                  else speech.startListening((t) => setDoubtInput(t));
                }}
                aria-label="Voice doubt input"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  speech.isListening
                    ? 'bg-[#FDF2F8] border-[#EC4899] text-[#EC4899]'
                    : 'border-[#E2E8F0] text-[#64748B] hover:text-[#4F46E5]'
                }`}
              >
                {speech.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                disabled={isDoubtLoading || !doubtInput.trim()}
                aria-label="Send doubt"
                className="p-2 rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
};
