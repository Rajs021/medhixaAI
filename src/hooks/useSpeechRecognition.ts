import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/medhixa';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

function getLangCode(language: Language): string {
  if (language === 'Telugu') return 'te-IN';
  if (language === 'Hindi') return 'hi-IN';
  return 'en-US';
}

export function useSpeechRecognition(language: Language = 'English') {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onTranscript: (text: string) => void) => {
      setError(null);
      if (!isSupported) {
        setError('Voice recognition is not supported in this browser. Please type your input instead.');
        return;
      }

      try {
        const RecognitionCtor =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition: SpeechRecognitionLike = new RecognitionCtor();
        recognition.lang = getLangCode(language);
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim();
          if (transcript) {
            onTranscript(transcript);
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setError('Microphone permission was denied. Please enable microphone access in your browser settings or type below.');
          } else if (event.error === 'no-speech') {
            setError('No speech detected. Try speaking clearly closer to your microphone.');
          } else {
            setError(`Voice input unavailable (${event.error}). You can type directly instead.`);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
      } catch {
        setIsListening(false);
        setError('Could not start microphone capture. Please use text input.');
      }
    },
    [isSupported, language]
  );

  return {
    isSupported,
    isListening,
    error,
    clearError: () => setError(null),
    startListening,
    stopListening,
  };
}
