import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/i18n";

// Minimal typing for the browser Web Speech API (not in TypeScript's DOM lib).
type RecognitionResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, RecognitionCtor | undefined>;
  return w["SpeechRecognition"] ?? w["webkitSpeechRecognition"] ?? null;
}

const SPEECH_LANG: Record<Language, string> = { en: "en-ZA", xh: "xh-ZA" };

/** Voice-note input: records one spoken phrase and returns its text. */
export function useVoiceNote(language: Language, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => () => recRef.current?.abort(), []);

  const start = useCallback((): boolean => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return false;
    const rec = new Ctor();
    rec.lang = SPEECH_LANG[language];
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (text) onTextRef.current(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
      return true;
    } catch {
      return false;
    }
  }, [language]);

  const stop = useCallback(() => recRef.current?.stop(), []);

  return { listening, start, stop };
}

function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_#`>~]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .trim();
}

/** Spoken responses. Returns false when no suitable voice exists on this device. */
export function speak(text: string, language: Language): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const target = SPEECH_LANG[language].toLowerCase();
  const prefix = language === "xh" ? "xh" : "en";
  const voice =
    voices.find((v) => v.lang.toLowerCase() === target) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (language === "xh" && !voice) return false;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(plainText(text));
  utterance.lang = SPEECH_LANG[language];
  utterance.rate = 0.9;
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
