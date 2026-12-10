"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const MAX_RECORDING_SECONDS = 90;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface UseVoiceInputOptions {
  draftInput: string;
  onDraftChange: (draft: string) => void;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function useVoiceInput({
  draftInput,
  onDraftChange,
}: UseVoiceInputOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const baseDraftRef = useRef<string>("");

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    cleanup();
    setIsRecording(false);
    setElapsedSeconds(0);
  }, [cleanup]);

  useEffect(() => cleanup, [cleanup]);

  const startRecording = useCallback(() => {
    if (isRecording) return;
    setVoiceError(null);

    const SpeechRecCtor = getSpeechRecognitionCtor();
    if (!SpeechRecCtor) {
      setVoiceError("Voice input is not supported in this browser.");
      return;
    }

    baseDraftRef.current = draftInput.trim();

    try {
      const recognition = new SpeechRecCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      let finalizedText = "";
      recognition.onresult = (event) => {
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? "";
          if (res.isFinal) {
            finalizedText += `${text} `;
          } else {
            interimText += text;
          }
        }
        const combined = `${finalizedText}${interimText}`.trim();
        if (combined) {
          const base = baseDraftRef.current;
          onDraftChange(base ? `${base} ${combined}` : combined);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceError("Microphone permission denied.");
        } else if (event.error === "audio-capture") {
          setVoiceError("No microphone found.");
        } else if (event.error && event.error !== "aborted" && event.error !== "no-speech") {
          setVoiceError("Voice recognition error. Please try again.");
        }
        stopRecording();
      };

      recognition.onend = () => {
        stopRecording();
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setVoiceError("Could not start voice input.");
      cleanup();
      return;
    }

    setElapsedSeconds(0);
    setIsRecording(true);

    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= MAX_RECORDING_SECONDS) {
          stopRecording();
          return MAX_RECORDING_SECONDS;
        }
        return next;
      });
    }, 1000);
  }, [cleanup, draftInput, isRecording, onDraftChange, stopRecording]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return {
    isRecording,
    elapsedSeconds,
    voiceError,
    clearVoiceError: () => setVoiceError(null),
    toggleRecording,
  };
}
