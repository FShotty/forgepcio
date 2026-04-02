"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

type VoiceMode = "loading" | "webspeech" | "record" | "none";

function MicIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <path d="M8 22h8" />
    </svg>
  );
}

function StopIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
    </svg>
  );
}

function isSpeechRecognitionAvailable(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window.SpeechRecognition ?? window.webkitSpeechRecognition);
}

function canUseMediaRecorder(): boolean {
  return typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

function pickRecorderMime(): string | undefined {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  for (const m of candidates) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return undefined;
}

export function VoiceTextarea({ value, onChange, disabled }: Props) {
  const [mode, setMode] = useState<VoiceMode>("loading");
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const valueRef = useRef(value);
  const recRef = useRef<SpeechRecognition | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mrRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (isSpeechRecognitionAvailable()) {
        if (!cancelled) setMode("webspeech");
        return;
      }
      try {
        const r = await fetch("/api/transcribe");
        const json = (await r.json()) as { data?: { enabled?: boolean } };
        const serverOk = json.data?.enabled === true;
        if (!cancelled) {
          if (serverOk && canUseMediaRecorder()) setMode("record");
          else setMode("none");
        }
      } catch {
        if (!cancelled) setMode("none");
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        /* ignore */
      }
      try {
        mrRef.current?.stop();
      } catch {
        /* ignore */
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopWebSpeech = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    recRef.current = null;
    setListening(false);
  }, []);

  const startWebSpeech = useCallback(() => {
    setSpeechError("");
    if (typeof window === "undefined") return;
    const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Ctor) {
      setMode("none");
      return;
    }

    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event: SpeechRecognitionEvent) => {
      let t = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          t += event.results[i][0].transcript;
        }
      }
      t = t.trim();
      if (!t) return;
      const prev = valueRef.current.trim();
      onChange(prev ? `${prev} ${t}` : t);
    };

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      if (e.error === "no-speech") return;
      setSpeechError(
        e.error === "not-allowed" ? "Microphone permission denied." : e.error,
      );
      recRef.current = null;
      setListening(false);
    };

    rec.onend = () => {
      if (recRef.current === rec) {
        recRef.current = null;
        setListening(false);
      }
    };

    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [onChange]);

  const stopRecording = useCallback(() => {
    try {
      mrRef.current?.stop();
    } catch {
      /* ignore */
    }
  }, []);

  const startRecording = useCallback(async () => {
    setSpeechError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = pickRecorderMime();
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const recorder = mrRef.current;
        mrRef.current = null;
        const blobType = recorder?.mimeType || mime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];
        setListening(false);

        if (blob.size < 64) {
          setSpeechError("Recording too short.");
          return;
        }

        setTranscribing(true);
        try {
          const fd = new FormData();
          const ext =
            blobType.includes("mp4") || blobType.includes("aac") || blobType.includes("m4a")
              ? "m4a"
              : "webm";
          fd.append("audio", blob, `clip.${ext}`);
          const res = await fetch("/api/transcribe", { method: "POST", body: fd });
          const data = (await res.json()) as { data?: { text?: string }; error?: string };
          if (!res.ok) throw new Error(data.error ?? "Transcription failed.");
          const text = (data.data?.text ?? "").trim();
          if (text) {
            const prev = valueRef.current.trim();
            onChange(prev ? `${prev} ${text}` : text);
          }
        } catch (e) {
          setSpeechError(e instanceof Error ? e.message : "Transcription failed.");
        } finally {
          setTranscribing(false);
        }
      };
      mrRef.current = mr;
      mr.start();
      setListening(true);
    } catch {
      setSpeechError("Microphone permission denied.");
    }
  }, [onChange]);

  const micDisabled = disabled || mode === "loading" || mode === "none" || transcribing;

  const handleMicClick = () => {
    if (mode === "webspeech") {
      if (listening) stopWebSpeech();
      else startWebSpeech();
      return;
    }
    if (mode === "record") {
      if (transcribing) return;
      if (listening) stopRecording();
      else void startRecording();
    }
  };

  const hint =
    mode === "loading"
      ? null
      : mode === "webspeech" && listening
        ? "Listening… speak now"
        : mode === "webspeech"
          ? null
          : mode === "record" && transcribing
            ? "Transcribing…"
            : mode === "record" && listening
              ? "Recording… tap stop when you’re done"
              : mode === "record"
                ? "Tap mic to record, tap stop to transcribe"
                : "Voice isn’t available here — type your description above.";

  const title =
    mode === "webspeech"
      ? listening
        ? "Stop listening"
        : "Talk into the mic"
      : mode === "record"
        ? transcribing
          ? "Please wait"
          : listening
            ? "Stop and transcribe"
            : "Record a message"
        : "Voice not available";

  return (
    <div className="space-y-2">
      <label className="block">
        <span className="forge-label">Describe your build (voice or type)</span>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={4}
          placeholder='Example: "I have $900. I want an RTX 4060. I game and use it for school."'
          className="forge-input min-h-[100px] resize-y"
        />
      </label>
      <div className="flex flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleMicClick}
          disabled={micDisabled}
          title={title}
          aria-label={
            mode === "webspeech"
              ? listening
                ? "Stop listening"
                : "Start voice input"
              : mode === "record"
                ? listening
                  ? "Stop recording and transcribe"
                  : "Start recording"
                : "Voice not available"
          }
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-white shadow-sm transition hover:opacity-95 disabled:opacity-50 dark:text-[#0f172a] ${
            listening || transcribing
              ? "bg-[var(--forge-accent-soft)] !text-[var(--forge-accent)] shadow-none ring-2 ring-[var(--forge-accent)] ring-offset-2 ring-offset-[var(--forge-bg)] dark:!text-[var(--forge-accent)]"
              : "[background:linear-gradient(135deg,var(--forge-accent),#0284c7)] dark:[background:linear-gradient(135deg,#38bdf8,#0ea5e9)]"
          }`}
        >
          {listening || transcribing ? <StopIcon className="h-6 w-6" /> : <MicIcon className="h-6 w-6" />}
        </button>
        {hint ? (
          <span
            className={`max-w-xs text-center text-xs ${
              mode === "none" ? "text-[var(--forge-text-muted)]" : "font-medium text-[var(--forge-accent)]"
            }`}
          >
            {hint}
          </span>
        ) : null}
      </div>
      {speechError ? <p className="text-sm text-red-500 dark:text-red-400">{speechError}</p> : null}
    </div>
  );
}
