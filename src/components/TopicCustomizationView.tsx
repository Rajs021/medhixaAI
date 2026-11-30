import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Check,
  Compass,
  Sparkles,
} from 'lucide-react';
import {
  AcademicLevel,
  CustomizationConfig,
  Difficulty,
  Genre,
  Language,
  LearningGoal,
  PrerequisiteItem,
  TeachingStyle,
  TerminologyPreference,
  TopicAnalysis,
  UserSettings,
  VideoLength,
} from '../types/medhixa';

interface TopicCustomizationViewProps {
  analysis: TopicAnalysis;
  settings: UserSettings;
  isGenerating: boolean;
  generationStage: string;
  onBack: () => void;
  onLearnPrerequisite: (prereqTitle: string) => void;
  onGenerate: (config: CustomizationConfig) => void;
}

const LANGUAGES: Language[] = ['English', 'Telugu', 'Hindi'];

const GENRES: Genre[] = [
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
];

const ACADEMIC_LEVELS: AcademicLevel[] = [
  'School',
  'Diploma',
  'Undergraduate',
  'B.Tech',
  'Medical',
  'Advanced',
  'General learner',
  'Custom',
];

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

const TEACHING_STYLES: TeachingStyle[] = [
  'Simple explanation',
  'Classroom style',
  'Step-by-step',
  'Visual explanation',
  'Real-world analogy',
  'Practical demonstration',
  'Exam-oriented',
  'Interview preparation',
];

const VIDEO_LENGTHS: { value: VideoLength; hint: string }[] = [
  { value: 'Short (1–3 min)', hint: '~6 scenes · concise intuition' },
  { value: 'Standard (3–6 min)', hint: '~7 scenes · balanced depth' },
  { value: 'Detailed (6–12 min)', hint: '~8–9 scenes · comprehensive' },
];

const LEARNING_GOALS: LearningGoal[] = [
  'Conceptual understanding',
  'Exam preparation',
  'Practical application',
  'Revision',
  'Interview preparation',
];

const TERMINOLOGY_PREFS: TerminologyPreference[] = [
  'Explain all technical terms',
  'Explain difficult terms only',
  'Keep English technical terms and explain them in selected language',
  'Use academic terminology',
];

export const TopicCustomizationView: React.FC<TopicCustomizationViewProps> = ({
  analysis,
  settings,
  isGenerating,
  generationStage,
  onBack,
  onLearnPrerequisite,
  onGenerate,
}) => {
  const [topic, setTopic] = useState(analysis.topicTitle);
  const [language, setLanguage] = useState<Language>(settings.defaultLanguage);
  const [terminologyLanguage, setTerminologyLanguage] = useState<'Match Narration' | 'English'>(
    settings.defaultTerminologyLanguage
  );
  const [genre, setGenre] = useState<Genre>(settings.defaultGenre);
  const [academicLevel, setAcademicLevel] = useState<AcademicLevel>(
    analysis.recommendedLevel || settings.learnerTrack
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(analysis.recommendedDifficulty);
  const [teachingStyle, setTeachingStyle] = useState<TeachingStyle>(settings.defaultTeachingStyle);
  const [videoLength, setVideoLength] = useState<VideoLength>('Standard (3–6 min)');
  const [learningGoal, setLearningGoal] = useState<LearningGoal>('Conceptual understanding');
  const [terminologyPreference, setTerminologyPreference] = useState<TerminologyPreference>(
    settings.defaultTerminologyPreference
  );
  const [customInstructions, setCustomInstructions] = useState('');
  const [prerequisites, setPrerequisites] = useState<PrerequisiteItem[]>(analysis.prerequisites);

  useEffect(() => {
    setTopic(analysis.topicTitle);
    setAcademicLevel(analysis.recommendedLevel || settings.learnerTrack);
    setDifficulty(analysis.recommendedDifficulty);
    setPrerequisites(analysis.prerequisites);
  }, [analysis, settings.learnerTrack]);

  const toggleSkipPrerequisite = (idx: number) => {
    setPrerequisites((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, skipped: !p.skipped } : p))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      topic: topic.trim() || analysis.topicTitle,
      category: analysis.category,
      summary: analysis.summary,
      language,
      terminologyLanguage,
      genre,
      academicLevel,
      difficulty,
      teachingStyle,
      videoLength,
      learningGoal,
      terminologyPreference,
      customInstructions: customInstructions.trim(),
      prerequisites: prerequisites.filter((p) => !p.skipped),
    });
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        <span className="text-xs text-[#64748B]">
          Topic Detection: {analysis.sourceMode === 'gemini-ai' ? 'Gemini AI' : 'Built-in Concept Engine'}
        </span>
      </div>

      {/* Topic Overview Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-semibold text-[#4F46E5]">
              {analysis.category} · Recommended: {analysis.recommendedLevel} ({analysis.recommendedDifficulty})
            </p>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Concept Title"
              className="w-full text-2xl font-display font-bold text-[#0F172A] bg-transparent border-b border-transparent focus:border-[#4F46E5] focus:outline-none pb-0.5"
            />
            <p className="text-sm text-[#475569] leading-relaxed">{analysis.summary}</p>
          </div>
        </div>

        {/* Prerequisite Finder */}
        {prerequisites.length > 0 && (
          <div className="pt-4 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0D9488]" />
                  Prerequisite Finder
                </h3>
                <p className="text-xs text-[#64748B]">
                  Review foundational concepts first or skip straight to {topic}. You are never blocked from continuing.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {prerequisites.map((pre, idx) => (
                <div
                  key={pre.title}
                  className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                    pre.skipped
                      ? 'bg-[#F8FAFC] border-[#E2E8F0] opacity-60'
                      : 'bg-[#F0FDFA] border-[#99F6E4]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0F172A]">{pre.title}</span>
                      <span className="text-[11px] font-medium text-[#0F766E] shrink-0">
                        {pre.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">{pre.whyUseful}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLearnPrerequisite(pre.title)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Learn Prerequisite
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSkipPrerequisite(idx)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] text-xs font-medium cursor-pointer"
                    >
                      {pre.skipped ? 'Include' : 'Skip'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Customization Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Language */}
          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              Learning Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {language !== 'English' && (
              <div className="mt-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3">
                <span className="text-xs text-[#475569]">Technical terms language:</span>
                <div className="flex items-center gap-1.5">
                  {(['English', 'Match Narration'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTerminologyLanguage(opt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                        terminologyLanguage === opt
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-white border border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Difficulty & Video Length */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-2">Difficulty</label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                      difficulty === diff
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                Video / Storyboard Length <span className="text-xs font-normal text-[#64748B]">(preference)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                {VIDEO_LENGTHS.map((len) => (
                  <button
                    key={len.value}
                    type="button"
                    onClick={() => setVideoLength(len.value)}
                    className={`p-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                      videoLength === len.value
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold">{len.value}</p>
                    <p className="text-[11px] opacity-80 mt-0.5">{len.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Genre */}
        <div>
          <label className="block text-sm font-semibold text-[#0F172A] mb-1">
            Storytelling Genre <span className="text-xs font-normal text-[#64748B]">(shapes narrative & analogies while preserving factual accuracy)</span>
          </label>
          <div className="flex flex-wrap gap-2 mt-2">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenre(g)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  genre === g
                    ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#4F46E5]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Academic Level & Teaching Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">Academic Level</label>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setAcademicLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    academicLevel === lvl
                      ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0D9488]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">Learning Goal</label>
            <div className="flex flex-wrap gap-2">
              {LEARNING_GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setLearningGoal(goal)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    learningGoal === goal
                      ? 'bg-[#F5F3FF] border-[#7C3AED] text-[#7C3AED]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Teaching Style */}
        <div>
          <label className="block text-sm font-semibold text-[#0F172A] mb-2">Teaching Style</label>
          <div className="flex flex-wrap gap-2">
            {TEACHING_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setTeachingStyle(style)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  teachingStyle === style
                    ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Technical Terminology Preference */}
        <div>
          <label className="block text-sm font-semibold text-[#0F172A] mb-2">
            Technical Terminology Preference
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TERMINOLOGY_PREFS.map((pref) => (
              <button
                key={pref}
                type="button"
                onClick={() => setTerminologyPreference(pref)}
                className={`p-3 rounded-xl text-left text-xs font-medium border flex items-center gap-2.5 transition-colors cursor-pointer ${
                  terminologyPreference === pref
                    ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-white'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    terminologyPreference === pref ? 'border-[#4F46E5] bg-[#4F46E5] text-white' : 'border-[#CBD5E1]'
                  }`}
                >
                  {terminologyPreference === pref && <Check className="w-2.5 h-2.5" />}
                </span>
                <span>{pref}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Instructions */}
        <div>
          <label htmlFor="custom-instructions" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
            Custom Instructions <span className="text-xs font-normal text-[#64748B]">(optional)</span>
          </label>
          <textarea
            id="custom-instructions"
            rows={2}
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder='e.g., "Explain this as if I am learning this concept for the first time."'
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        {/* Generate CTA */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-[#0D9488]" />
            Generates scenes, storyboard visuals, bilingual glossary, notes, quiz & flashcards.
          </div>
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? generationStage || 'Generating Learning Experience...' : 'Generate Learning Experience'}
          </button>
        </div>
      </form>
    </div>
  );
};
