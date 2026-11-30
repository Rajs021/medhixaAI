import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  Languages,
  Mic,
  MicOff,
  Play,
  PlaySquare,
  Route,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ASSETS,
  EXAMPLE_QUERIES,
  SUBJECT_CATEGORIES,
} from '../data/demoKnowledgeBase';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import {
  Language,
  LearningPath,
  LessonExperience,
  NavSection,
  SubjectCategory,
  UserSettings,
} from '../types/medhixa';

interface HomeDashboardProps {
  settings: UserSettings;
  lessons: LessonExperience[];
  learningPaths: LearningPath[];
  studyMinutes: number;
  isAnalyzingQuery: boolean;
  onSearchTopic: (query: string) => void;
  onOpenLesson: (lesson: LessonExperience) => void;
  onSelectCategory: (category: SubjectCategory) => void;
  onNavigate: (nav: NavSection) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  settings,
  lessons,
  learningPaths,
  studyMinutes,
  isAnalyzingQuery,
  onSearchTopic,
  onOpenLesson,
  onSelectCategory,
  onNavigate,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const speech = useSpeechRecognition(settings.defaultLanguage as Language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroQuery.trim() || isAnalyzingQuery) return;
    onSearchTopic(heroQuery.trim());
  };

  const handleVoice = () => {
    if (speech.isListening) {
      speech.stopListening();
      return;
    }
    speech.startListening((text) => {
      setHeroQuery(text);
      onSearchTopic(text);
    });
  };

  const recentLessons = lessons.slice(0, 3);
  const savedLessons = lessons.filter((l) => l.saved).slice(0, 3);
  const continueLesson = lessons[0];
  const quizScores = lessons.filter((l) => typeof l.quizScore === 'number').map((l) => l.quizScore as number);
  const avgQuiz = quizScores.length
    ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
    : 0;

  return (
    <div className="space-y-10 pb-10">
      {/* Hero Welcome + Main Natural Language Search */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#4F46E5] tracking-wide">
                MEDHIXA · Don&apos;t just learn. Understand.
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] mt-2 leading-tight text-balance">
                Welcome to MEDHIXA, {settings.learnerName}. What would you like to understand today?
              </h1>
              <p className="text-sm sm:text-base text-[#64748B] mt-3 max-w-2xl leading-relaxed">
                Ask a natural question, paste confusing faculty jargon, or enter any concept. Get personalized storyboards, interactive diagrams, and multilingual explanations in English, Telugu, or Hindi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search a concept, question, formula, topic or technical term..."
                    aria-label="Search a concept"
                    className="w-full pl-12 pr-12 py-3.5 text-sm sm:text-base bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:outline-none focus:border-[#4F46E5] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleVoice}
                    aria-label="Voice search input"
                    title="Speak your question"
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors cursor-pointer ${
                      speech.isListening
                        ? 'bg-[#FDF2F8] text-[#EC4899]'
                        : 'text-[#64748B] hover:text-[#4F46E5] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    {speech.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={isAnalyzingQuery}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {isAnalyzingQuery ? 'Analyzing...' : 'Start Understanding'}
                </button>
              </div>

              {speech.error && (
                <p className="text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-lg">
                  {speech.error}
                </p>
              )}

              {/* Quick Natural Language Examples */}
              <div className="pt-1">
                <p className="text-xs font-medium text-[#64748B] mb-2">Try asking:</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_QUERIES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        setHeroQuery(ex);
                        onSearchTopic(ex);
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] hover:border-[#4F46E5] hover:text-[#4F46E5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] relative min-h-[220px]">
              <img
                src={ASSETS.hero}
                alt="MEDHIXA personalized concept learning studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Tools + Learning Progress Snapshot */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#4F46E5] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">
            AI Learning Workspace
          </h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Interactive scene-based stories, diagrams, quizzes & adaptive explanations.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('youtube')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#0D9488] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center mb-3">
            <PlaySquare className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] group-hover:text-[#0D9488] transition-colors">
            YouTube Learning
          </h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Discover curated educational videos filtered by language and academic depth.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('translator')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#8B5CF6] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center mb-3">
            <Languages className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] group-hover:text-[#7C3AED] transition-colors">
            Terminology Translator
          </h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Understand what your faculty means—paste lecture phrases or tough terms.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('progress')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#F59E0B] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center mb-3">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A]">Your Learning Progress</h3>
          <div className="flex items-center gap-3 text-xs text-[#64748B] mt-2 tabular-nums">
            <span>{lessons.length} concepts</span>
            <span aria-hidden="true">·</span>
            <span>{avgQuiz}% quiz avg</span>
            <span aria-hidden="true">·</span>
            <span>{studyMinutes}m studied</span>
          </div>
        </button>
      </section>

      {/* Continue Learning & Recently Watched */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {continueLesson && (
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#0D9488]">Continue Learning</p>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{continueLesson.title}</h2>
              <p className="text-xs text-[#64748B] mt-1">
                {continueLesson.category} · {continueLesson.config.language} · {continueLesson.config.genre}
              </p>
              <p className="text-sm text-[#475569] mt-3 line-clamp-3 leading-relaxed">
                {continueLesson.summary}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <div className="text-xs text-[#64748B] tabular-nums">
                Scene {continueLesson.completedScenes?.length || 1} of {continueLesson.scenes.length}
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(continueLesson)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Resume Workspace
              </button>
            </div>
          </div>
        )}

        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Recently Watched</h2>
              <p className="text-xs text-[#64748B]">Jump right back into any concept workspace.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recent')}
              className="text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentLessons.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#0F172A] truncate">{item.title}</h4>
                  <p className="text-xs text-[#64748B] mt-0.5 truncate">
                    {item.category} · {item.config.language} · {item.config.academicLevel} · {item.scenes.length} scenes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLesson(item)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore 12 Subjects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Explore Subjects</h2>
            <p className="text-sm text-[#64748B]">Select a discipline to browse concepts and customize your learning style.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F46E5] hover:underline cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            Browse all 12
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {SUBJECT_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className="text-left bg-white border border-[#E2E8F0] hover:border-[#4F46E5] rounded-2xl p-4 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${cat.accentBg} ${cat.accentText}`}>
                    {cat.name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">{cat.description}</p>
              </div>
              <p className="text-[11px] text-[#475569] mt-3 pt-2.5 border-t border-[#F1F5F9] truncate">
                {cat.sampleTopics.join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Suggested Learning Paths & Saved Lessons */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Suggested Learning Paths</h2>
              <p className="text-xs text-[#64748B]">Structured sequences starting with essential prerequisites.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('paths')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer"
            >
              <Route className="w-3.5 h-3.5" />
              All paths
            </button>
          </div>
          <div className="space-y-3">
            {learningPaths.slice(0, 3).map((path) => {
              const done = path.topics.filter((t) => t.completed).length;
              const pct = Math.round((done / path.topics.length) * 100);
              const nextTopic = path.topics.find((t) => !t.completed)?.title || path.topics[0].title;
              return (
                <div key={path.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#4F46E5] font-medium">
                      {path.category} · {path.audience}
                    </p>
                    <h4 className="text-sm font-semibold text-[#0F172A] mt-0.5">{path.title}</h4>
                    <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                      {done}/{path.topics.length} completed ({pct}%) · Next: {nextTopic}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSearchTopic(nextTopic)}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#4F46E5] text-xs font-semibold text-[#0F172A] hover:text-[#4F46E5] transition-colors shrink-0 cursor-pointer"
                  >
                    Learn Next
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Saved Lessons & Recommended</h2>
              <p className="text-xs text-[#64748B]">Quick revision bookmarks from your library.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Library
            </button>
          </div>
          <div className="space-y-2.5">
            {savedLessons.length > 0 ? (
              savedLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson(lesson)}
                  className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] border border-[#E2E8F0] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F172A] truncate">{lesson.title}</span>
                    <Clock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    {lesson.category} · {lesson.config.language} · {lesson.config.teachingStyle}
                  </p>
                </button>
              ))
            ) : (
              <p className="text-xs text-[#64748B] py-4">Save any lesson inside the AI Learning Workspace to bookmark it here.</p>
            )}

            <div className="pt-3 border-t border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#0F172A] mb-2">Recommended Topics for {settings.learnerTrack}</p>
              <div className="flex flex-wrap gap-2">
                {['Neural Networks', 'Eigenvalues & Eigenvectors', 'Transformer Architecture', 'Recursion'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onSearchTopic(t)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[#E2E8F0] hover:border-[#4F46E5] hover:text-[#4F46E5] cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
