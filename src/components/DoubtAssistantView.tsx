import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Trash2,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { askDoubtAssistant } from '../services/api';
import { DoubtMessage, Language, LessonExperience } from '../types/medhixa';

interface DoubtAssistantViewProps {
  lessons: LessonExperience[];
  activeLesson: LessonExperience | null;
  defaultLanguage: Language;
}

const QUICK_PROMPTS = [
  'Explain this more simply',
  'Why does this happen?',
  'Give me a real-world example',
  'Explain the formula',
  'Explain in Telugu',
  'Explain in Hindi',
  'Give me a diagram explanation',
  'What should I learn before this?',
  'Give me 3 practice interview questions',
];

export const DoubtAssistantView: React.FC<DoubtAssistantViewProps> = ({
  lessons,
  activeLesson,
  defaultLanguage,
}) => {
  const [selectedTopic, setSelectedTopic] = useState(
    activeLesson?.title || lessons[0]?.title || 'Deadlock in Operating Systems'
  );
  const [language, setLanguage] = useState<Language>(activeLesson?.config.language || defaultLanguage);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DoubtMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content:
        'Welcome to the MEDHIXA Doubt Assistant. Pick any concept above or ask your question directly—we will break it down patiently step by step without jargon.',
      timestamp: 'Now',
      suggestedFollowUps: ['Explain this more simply', 'Give me a real-world example'],
    },
  ]);

  const speech = useSpeechRecognition(language);

  const sendMessage = async (textOverride?: string) => {
    const q = (textOverride ?? input).trim();
    if (!q || isLoading) return;
    if (!textOverride) setInput('');

    const matchedLesson = lessons.find((l) => l.title === selectedTopic);
    const userMsg: DoubtMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsLoading(true);

    const reply = await askDoubtAssistant({
      question: q,
      topic: selectedTopic,
      language,
      lessonSummary: matchedLesson?.summary,
      history: nextHistory,
    });
    setMessages((prev) => [...prev, reply]);
    setIsLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4F46E5]">Patient Contextual AI Tutor</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1">MEDHIXA Doubt Assistant</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Ask follow-up questions, request simpler analogies, or generate practice questions in English, Telugu, or Hindi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Topic context"
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
          >
            {Array.from(new Set([selectedTopic, ...lessons.map((l) => l.title), 'Neural Networks', 'Eigenvalues & Eigenvectors'])).map((t) => (
              <option key={t} value={t}>
                Context: {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Assistant language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
          >
            <option value="English">English</option>
            <option value="Telugu">Telugu</option>
            <option value="Hindi">Hindi</option>
          </select>

          <button
            type="button"
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Suggested Question Buttons */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#4F46E5] hover:text-[#4F46E5] text-xs font-medium text-[#334155] transition-colors cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Panel */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col">
        <div className="p-5 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto">
          {messages.length === 0 && (
            <div className="text-center py-12 text-sm text-[#64748B]">
              <MessageSquare className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
              Conversation cleared. Ask any question about {selectedTopic} below!
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-2xl text-sm leading-relaxed space-y-2 max-w-3xl ${
                msg.role === 'user'
                  ? 'bg-[#4F46E5] text-white ml-auto'
                  : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]'
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-[11px] opacity-75">
                <span className="font-semibold">
                  {msg.role === 'user' ? 'You' : `MEDHIXA Tutor · ${selectedTopic}`}
                </span>
                <span>{msg.timestamp}</span>
              </div>
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.medicalNotice && (
                <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {msg.medicalNotice}
                </p>
              )}
              {msg.role === 'assistant' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestedFollowUps?.slice(0, 3).map((fu) => (
                      <button
                        key={fu}
                        type="button"
                        onClick={() => sendMessage(fu)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[11px] text-[#475569] hover:border-[#4F46E5] hover:text-[#4F46E5] cursor-pointer"
                      >
                        {fu}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(msg.content);
                      setCopiedId(msg.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#4F46E5] cursor-pointer"
                  >
                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === msg.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#64748B] max-w-md">
              Preparing a clear explanation...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-2"
        >
          {speech.error && (
            <p className="text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1.5 rounded-lg">
              {speech.error}
            </p>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask any doubt about ${selectedTopic}...`}
              className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#4F46E5]"
            />
            <button
              type="button"
              onClick={() => {
                if (speech.isListening) speech.stopListening();
                else speech.startListening((t) => setInput(t));
              }}
              aria-label="Voice input"
              className={`p-2.5 rounded-xl border bg-white transition-colors cursor-pointer ${
                speech.isListening
                  ? 'border-[#EC4899] text-[#EC4899]'
                  : 'border-[#E2E8F0] text-[#64748B] hover:text-[#4F46E5]'
              }`}
            >
              {speech.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
