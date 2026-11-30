import { useCallback, useEffect, useRef, useState } from 'react';
import { synthesizeGeminiSpeech } from '../services/api';
import { Language } from '../types/medhixa';

export type VoiceEngineUsed = 'none' | 'gemini-tts' | 'browser-speech';

export function useVoicePlayback() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [engineUsed, setEngineUsed] = useState<VoiceEngineUsed>('none');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speak = useCallback(
    async (text: string, language: Language, rate = 1, volume = 1) => {
      stop();
      if (!text.trim()) return;

      setIsLoadingAudio(true);
      setStatusNote(null);

      // Try server-side Gemini TTS first
      const ttsResult = await synthesizeGeminiSpeech(text, language);
      setIsLoadingAudio(false);

      if (ttsResult.audioBase64) {
        try {
          const audio = new Audio(`data:${ttsResult.mimeType};base64,${ttsResult.audioBase64}`);
          audio.playbackRate = rate;
          audio.volume = Math.max(0, Math.min(1, volume));
          audioRef.current = audio;
          setEngineUsed('gemini-tts');
          setStatusNote(`Playing Gemini AI Speech (${language})`);
          setIsSpeaking(true);
          audio.onended = () => {
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            setStatusNote('Audio playback encountered an error.');
          };
          await audio.play();
          return;
        } catch {
          // Fall through to browser speech synthesis if autoplay or decode fails
        }
      }

      // Honest browser speech synthesis fallback
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language === 'Telugu' ? 'te-IN' : language === 'Hindi' ? 'hi-IN' : 'en-US';
        utterance.rate = rate;
        utterance.volume = Math.max(0, Math.min(1, volume));
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => {
          setIsSpeaking(false);
          setStatusNote('Browser speech synthesis unavailable for this voice.');
        };
        setEngineUsed('browser-speech');
        setStatusNote(
          ttsResult.fallbackReason
            ? `Playing Browser Voice Synthesis (${language}) — ${ttsResult.fallbackReason}`
            : `Playing Browser Voice Synthesis (${language})`
        );
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } else {
        setEngineUsed('none');
        setStatusNote('Speech synthesis is unavailable in this browser.');
      }
    },
    [stop]
  );

  return {
    isSpeaking,
    isLoadingAudio,
    engineUsed,
    statusNote,
    speak,
    stop,
  };
}
