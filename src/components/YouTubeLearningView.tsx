import React, { useState } from 'react';
import { ExternalLink, PlaySquare, Search, Sparkles } from 'lucide-react';
import { Language, LessonExperience } from '../types/medhixa';

interface YouTubeLearningViewProps {
  currentLesson: LessonExperience | null;
  onGenerateAiLesson: (topicQuery: string) => void;
}

const CURATED_TOPICS = [
  {
    topic: 'Deadlock in Operating Systems',
    category: 'Computer Science',
    queries: {
      English: 'Deadlock in Operating Systems Coffman conditions animation',
      Telugu: 'Deadlock in OS Telugu explanation',
      Hindi: 'Deadlock in Operating System Hindi explanation Gate Smashers',
    },
    focusPoints: ['4 Coffman Conditions', 'Resource Allocation Graph', 'Banker’s Algorithm'],
  },
  {
    topic: 'Binary Search Algorithm',
    category: 'Computer Science',
    queries: {
      English: 'Binary Search algorithm visual explanation O(log n)',
      Telugu: 'Binary Search Telugu programming explanation',
      Hindi: 'Binary Search Hindi algorithm explanation',
    },
    focusPoints: ['Sorted Array Requirement', 'Safe Midpoint Formula', 'O(log n) Analysis'],
  },
  {
    topic: 'The Cardiac Cycle',
    category: 'Medical',
    queries: {
      English: 'Cardiac cycle physiology systole diastole Wiggers diagram',
      Telugu: 'Cardiac cycle physiology explanation Telugu',
      Hindi: 'Cardiac cycle physiology Hindi MBBS explanation',
    },
    focusPoints: ['S1 & S2 Heart Sounds', 'Isovolumetric Contraction', 'Pressure Gradients'],
  },
  {
    topic: 'Transformer Architecture',
    category: 'Computer Science',
    queries: {
      English: 'Attention is all you need Transformer architecture visual',
      Telugu: 'Transformers self attention explanation Telugu',
      Hindi: 'Transformer architecture self attention Hindi',
    },
    focusPoints: ['Self-Attention Q K V', 'Positional Encoding', 'Multi-Head Attention'],
  },
];

export const YouTubeLearningView: React.FC<YouTubeLearningViewProps> = ({
  currentLesson,
  onGenerateAiLesson,
}) => {
  const [query, setQuery] = useState(currentLesson?.title || '');
  const [language, setLanguage] = useState<Language>(currentLesson?.config.language || 'English');
  const [depth, setDepth] = useState<'Beginner Intuition' | 'Exam Lecture' | 'Visual Animation'>('Visual Animation');

  const activeTopic = query.trim() || currentLesson?.title || 'Binary Search';
  const constructedSearch = `${activeTopic} ${language === 'English' ? '' : language} ${depth} educational`.trim();
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(constructedSearch)}`;

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#0D9488]">Educational Video Discovery</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1">YouTube Learning Companion</h1>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
            Build targeted educational YouTube search queries filtered by language and teaching depth, or convert any topic into a personalized MEDHIXA AI Lesson.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter any concept (e.g. Eigenvalues, Cardiac Cycle, Recursion)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="YouTube video language"
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
            >
              <option value="English">English Lectures</option>
              <option value="Telugu">Telugu Explanations</option>
              <option value="Hindi">Hindi Explanations</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={depth}
              onChange={(e) => setDepth(e.target.value as any)}
              aria-label="YouTube depth filter"
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
            >
              <option value="Visual Animation">Visual Animation</option>
              <option value="Beginner Intuition">Beginner Intuition</option>
              <option value="Exam Lecture">Exam Lecture</option>
            </select>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#64748B]">Smart YouTube Search Query</p>
            <p className="text-sm font-mono font-medium text-[#0F172A] truncate mt-0.5">
              {constructedSearch}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors"
            >
              <PlaySquare className="w-4 h-4" />
              Search on YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onGenerateAiLesson(activeTopic)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Create AI Lesson Instead
            </button>
          </div>
        </div>
      </div>

      {/* Curated Topic Discovery Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CURATED_TOPICS.map((item) => {
          const langQuery = item.queries[language];
          const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(langQuery)}`;
          return (
            <div key={item.topic} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#4F46E5]">
                  {item.category} · {language}
                </p>
                <h3 className="text-lg font-bold text-[#0F172A] mt-1">{item.topic}</h3>
                <p className="text-xs text-[#64748B] mt-2">Key checkpoints to watch for:</p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#334155] list-disc list-inside">
                  {item.focusPoints.map((fp) => (
                    <li key={fp}>{fp}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E8F0]">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#0D9488] text-xs font-semibold text-[#0F172A] hover:text-[#0D9488] transition-colors"
                >
                  Open YouTube Results
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onGenerateAiLesson(item.topic)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Launch AI Lesson
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
