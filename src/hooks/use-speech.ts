import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/i18n";

export type VoiceNoteError = "unsupported" | "denied" | "empty" | "failed";

function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return undefined;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

/** Records a voice note with the device microphone and transcribes it in English or isiXhosa via /api/transcribe. */
export function useVoiceNote(
  language: Language,
  onText: (text: string) => void,
  onError: (reason: VoiceNoteError) => void,
) {
  const [status, setStatus] = useState<"idle" | "recording" | "transcribing">("idle");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  const onTextRef = useRef(onText);
  const onErrorRef = useRef(onError);
  onTextRef.current = onText;
  onErrorRef.current = onError;

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(
    () => () => {
      cancelledRef.current = true;
      abortRef.current?.abort();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      releaseStream();
    },
    [releaseStream],
  );

  const start = useCallback(async () => {
    if (status !== "idle") return;
    if (
      typeof window === "undefined" ||
      typeof MediaRecorder === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      onErrorRef.current("unsupported");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      onErrorRef.current(name === "NotAllowedError" || name === "PermissionDeniedError" ? "denied" : "unsupported");
      return;
    }

    cancelledRef.current = false;
    streamRef.current = stream;
    chunksRef.current = [];

    const mimeType = pickRecorderMime();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      releaseStream();
      onErrorRef.current("unsupported");
      return;
    }

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };

    recorder.onerror = () => {
      releaseStream();
      recorderRef.current = null;
      setStatus("idle");
      onErrorRef.current("failed");
    };

    recorder.onstop = async () => {
      releaseStream();
      recorderRef.current = null;
      if (cancelledRef.current) return;

      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
      chunksRef.current = [];
      if (blob.size < 400) {
        setStatus("idle");
        onErrorRef.current("empty");
        return;
      }

      setStatus("transcribing");
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const form = new FormData();
        form.append("audio", blob, "voice-note.webm");
        form.append("language", language);
        const res = await fetch("/api/transcribe", { method: "POST", body: form, signal: controller.signal });
        if (!res.ok) throw new Error("transcribe_failed");
        const data = (await res.json()) as { text?: string };
        const text = (data.text ?? "").trim();
        setStatus("idle");
        if (text) {
          onTextRef.current(text);
        } else {
          onErrorRef.current("empty");
        }
      } catch {
        if (!controller.signal.aborted) {
          setStatus("idle");
          onErrorRef.current("failed");
        }
      } finally {
        abortRef.current = null;
      }
    };

    recorderRef.current = recorder;
    recorder.start();
    setStatus("recording");
  }, [language, releaseStream, status]);

  const stop = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  return { listening: status === "recording", transcribing: status === "transcribing", start, stop };
}

/** Plays AI-generated spoken answers in English or isiXhosa via /api/speech with per-message caching. */
export function useSpeechPlayer() {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setLoadingId(null);
    setPlayingId(null);
  }, []);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      stop();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [stop]);

  const play = useCallback(
    async (id: string, text: string, language: Language): Promise<boolean> => {
      if (playingId === id || loadingId === id) {
        stop();
        return true;
      }
      stop();

      const cacheKey = `${language}:${text}`;
      let url = cacheRef.current.get(cacheKey);

      if (!url) {
        setLoadingId(id);
        const controller = new AbortController();
        abortRef.current = controller;
        try {
          const res = await fetch("/api/speech", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, language }),
            signal: controller.signal,
          });
          if (!res.ok) throw new Error("speech_failed");
          const blob = await res.blob();
          url = URL.createObjectURL(blob);
          cacheRef.current.set(cacheKey, url);
        } catch {
          if (controller.signal.aborted) return true;
          setLoadingId(null);
          return false;
        } finally {
          abortRef.current = null;
        }
      }

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        audioRef.current = null;
        setPlayingId(null);
      };
      audio.onerror = () => {
        audioRef.current = null;
        setPlayingId(null);
      };

      try {
        await audio.play();
        setLoadingId(null);
        setPlayingId(id);
        return true;
      } catch {
        audioRef.current = null;
        setLoadingId(null);
        setPlayingId(null);
        return false;
      }
    },
    [loadingId, playingId, stop],
  );

  return { loadingId, playingId, play, stop };
}
