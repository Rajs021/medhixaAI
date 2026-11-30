import React, { useState } from 'react';
import { ArrowRight, Languages, Mic, MicOff, Sparkles } from 'lucide-react';
import { SUBJECT_CATEGORIES } from '../data/demoKnowledgeBase';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { translateTerminology } from '../services/api';
import {
  Language,
  SubjectCategory,
  TerminologyTranslationResult,
} from '../types/medhixa';

interface TerminologyTranslatorViewProps {
  defaultLanguage: Language;
  onLearnConcept: (topicTitle: string) => void;
}

const SAMPLE_LECTURE_PHRASES = [
  'What does asymptotic behavior mean?',
  'The system enters a race condition without mutual exclusion.',
  'Ventricular preload increases stroke volume via the Frank-Starling mechanism.',
  'Eigenvectors remain invariant in direction under linear transformation.',
];

export const TerminologyTranslatorView: React.FC<TerminologyTranslatorViewProps> = ({
  defaultLanguage,
  onLearnConcept,
}) => {
  const [input, setInput] = useState('What does asymptotic behavior mean?');
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [category, setCategory] = useState<SubjectCategory>('Computer Science');
  const [isTranslating, setIsTranslating] = useState(false);
  const [result, setResult] = useState<TerminologyTranslationResult | null>(null);

  const speech = useSpeechRecognition(language);

  const handleTranslate = async (textOverride?: string) => {
    const phrase = (textOverride ?? input).trim();
    if (!phrase || isTranslating) return;
    if (textOverride) setInput(textOverride);
    setIsTranslating(true);
    const res = await translateTerminology({ input: phrase, language, category });
    setResult(res);
    setIsTranslating(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#7C3AED]">Faculty Terminology Translator</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1">
            Understand What Your Faculty Means
          </h1>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
            Paste a confusing lecture sentence, technical term, or textbook phrase. Get its plain-English meaning, formal academic definition, concrete analogy, and explanation in English, Telugu, or Hindi.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTranslate();
          }}
          className="space-y-4"
        >
          <div className="relative">
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Paste a technical term or sentence from a lecture (e.g., "What does asymptotic behavior mean?")'
              className="w-full p-4 pr-12 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
            />
            <button
              type="button"
              onClick={() => {
                if (speech.isListening) speech.stopListening();
                else speech.startListening((t) => setInput(t));
              }}
              aria-label="Voice input for faculty phrase"
              className={`absolute right-3 top-3 p-2 rounded-lg transition-colors cursor-pointer ${
                speech.isListening
                  ? 'bg-[#FDF2F8] text-[#EC4899]'
                  : 'text-[#64748B] hover:text-[#4F46E5] hover:bg-[#EEF2FF]'
              }`}
            >
              {speech.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {speech.error && (
            <p className="text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-lg">
              {speech.error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Target explanation language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
              >
                <option value="English">Explain in English</option>
                <option value="Telugu">Explain in Telugu</option>
                <option value="Hindi">Explain in Hindi</option>
              </select>

              <select
                aria-label="Academic category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
              >
                {SUBJECT_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isTranslating || !input.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Languages className="w-4 h-4" />
              {isTranslating ? 'Decoding Terminology...' : 'Decode Meaning'}
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#64748B] mb-2">Sample lecture phrases:</p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_LECTURE_PHRASES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleTranslate(p)}
                className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#4F46E5] text-xs text-[#334155] hover:text-[#4F46E5] cursor-pointer text-left"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div>
              <p className="text-xs font-medium text-[#7C3AED]">
                {result.category} · {result.language} · {result.sourceMode === 'gemini-ai' ? 'Gemini AI' : 'Built-in Decoder'}
              </p>
              <h2 className="text-lg font-bold text-[#0F172A] mt-1">
                &ldquo;{result.originalPhrase}&rdquo;
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onLearnConcept(result.suggestedTopic)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Learn This Concept ({result.suggestedTopic})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE]">
              <h3 className="text-xs font-bold text-[#312E81] mb-1.5">Simplified Meaning</h3>
              <p className="text-sm text-[#1E1B4B] leading-relaxed">{result.simpleMeaning}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <h3 className="text-xs font-bold text-[#0F172A] mb-1.5">Academic Definition</h3>
              <p className="text-sm text-[#334155] leading-relaxed">{result.academicDefinition}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]">
              <h3 className="text-xs font-bold text-[#134E4A] mb-1.5">Concrete Example</h3>
              <p className="text-sm text-[#0F766E] leading-relaxed">{result.example}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
              <h3 className="text-xs font-bold text-[#78350F] mb-1.5">Intuitive Analogy</h3>
              <p className="text-sm text-[#92400E] leading-relaxed">{result.analogy}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <h3 className="text-xs font-bold text-[#0F172A] mb-1.5">
              Explanation in {result.language}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">{result.nativeExplanation}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-semibold text-[#64748B]">Related terminology:</span>
            {result.relatedTerms.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleTranslate(term)}
                className="px-3 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#4F46E5] text-xs font-medium text-[#0F172A] hover:text-[#4F46E5] cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
