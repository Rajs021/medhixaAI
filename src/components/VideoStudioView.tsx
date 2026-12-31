import React, { useEffect, useState } from 'react';
import { AlertCircle, Film, Play, RefreshCw, Sparkles, Volume2 } from 'lucide-react';

interface VideoStudioViewProps {
  onToast: (msg: string) => void;
}

export const VideoStudioView: React.FC<VideoStudioViewProps> = ({ onToast }) => {
  const [subject, setSubject] = useState('Computer Networks');
  const [topic, setTopic] = useState('TCP/IP Model');
  const [language, setLanguage] = useState('English');
  const [level, setLevel] = useState('Beginner');
  const [duration, setDuration] = useState('3-5 minutes');
  const [style, setStyle] = useState('Visual Diagram & Narration');
  const [provider, setProvider] = useState('programmatic');
  const [providers, setProviders] = useState<any[]>([]);

  const [activeJob, setActiveJob] = useState<any>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/video/status')
      .then((r) => r.json())
      .then((d) => setProviders(d.providers || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeJob || activeJob.status === 'completed' || activeJob.status === 'failed') return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/video/jobs/${activeJob.id}`);
        const data = await res.json();
        if (data.job) {
          setActiveJob(data.job);
          if (data.job.status === 'completed') {
            onToast('Educational video ready!');
          }
        }
      } catch {
        // ignore transient poll error
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeJob]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setActiveSceneIdx(0);
    try {
      const res = await fetch('/api/video/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ subject, topic, language, level, duration, style, provider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to start video job');
      setActiveJob(data);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to start video job.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async () => {
    if (!activeJob?.id) return;
    const res = await fetch(`/api/video/jobs/${activeJob.id}/retry`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setActiveJob({ ...activeJob, status: 'queued', progress: 10, error_message: '' });
    } else {
      onToast(data.message || 'Retry failed');
    }
  };

  const blueprint = (() => {
    try {
      return activeJob?.blueprint_json ? JSON.parse(activeJob.blueprint_json) : null;
    } catch {
      return null;
    }
  })();

  const scenes: any[] = blueprint?.scenes || [];
  const currentScene = scenes[activeSceneIdx];

  const speakNarration = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utter);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Video Studio</h1>
        <p className="text-sm text-slate-600">
          Asynchronous educational video generation with open-weight diffusion models (Wan 2.2, HunyuanVideo, LTX-Video) and built-in Programmatic Animation.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Topic / Concept</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
              <option>English</option>
              <option>Telugu</option>
              <option>Hindi</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Duration</label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
              <option>1-3 minutes</option>
              <option>3-5 minutes</option>
              <option>6-10 minutes</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Visual Style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
              <option>Visual Diagram & Narration</option>
              <option>Real-World Storytelling</option>
              <option>Whiteboard Walkthrough</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Video Engine</label>
            <select value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
              {providers.length > 0 ? (
                providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.configured ? '✓' : '(Unconfigured)'}
                  </option>
                ))
              ) : (
                <option value="programmatic">Programmatic Educational Animation</option>
              )}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" /> {submitting ? 'Starting Job...' : 'Generate Educational Video'}
        </button>
      </form>

      {activeJob && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-600" />
              <span className="font-bold text-slate-900">
                Job Status: <span className="uppercase text-indigo-600">{activeJob.status}</span> ({activeJob.progress}%)
              </span>
            </div>
            {activeJob.status === 'failed' && (
              <button
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 hover:bg-slate-200"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            )}
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${activeJob.progress}%` }} />
          </div>

          {activeJob.error_message && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{activeJob.error_message}</span>
            </div>
          )}

          {scenes.length > 0 && currentScene && (
            <div className="space-y-4 pt-2">
              <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-3">
                <div className="flex items-center justify-between text-xs text-indigo-300">
                  <span>Scene {currentScene.sceneNumber} of {scenes.length} • {currentScene.title}</span>
                  <span>{currentScene.durationSeconds}s</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-slate-200">
                  <div className="text-[11px] uppercase text-indigo-400 font-semibold mb-1">Visual Scene</div>
                  {currentScene.visualPrompt}
                </div>
                <div className="p-3 rounded-xl bg-black/50 text-sm text-center text-amber-200">
                  "{currentScene.narration}"
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => speakNarration(currentScene.narration)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Speak Narration
                  </button>
                  <div className="flex gap-2">
                    {scenes.map((s, idx) => (
                      <button
                        key={s.sceneNumber}
                        type="button"
                        onClick={() => setActiveSceneIdx(idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          idx === activeSceneIdx ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
