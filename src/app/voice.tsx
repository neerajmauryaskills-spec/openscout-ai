"use client";
import { prepare, capture } from "./local-speech";
import { Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLibrary } from "./shell";
type Speech = {
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onend: () => void;
  onerror: () => void;
};
type Engine = new () => Speech;
export function Voice({ done }: { done: (value: string) => void }) {
  const { notice } = useLibrary();
  const [open, show] = useState(false);
  const [model, change] = useState<"off" | "loading" | "ready">("off");
  const service = useRef<ReturnType<typeof prepare> | null>(null);
  const current = useRef<Pick<Speech, "stop" | "abort"> | null>(null);
  function reset() {
    const previous = current.current;
    current.current = null;
    previous?.abort();
    set(null);
  }
  function failed() {
    reset();
    service.current?.dispose();
    service.current = null;
    change("off");
    show(true);
    notice(
      "Auto voice unavailable. Choose Hindi or English, or type your search.",
    );
  }
  function automatic() {
    if (!service.current) {
      change("loading");
      try {
        service.current = prepare(() => change("ready"), failed);
      } catch {
        failed();
      }
      return;
    }
    show(false);
    set("Waiting for microphone…");
    current.current = capture(
      service.current.worker,
      set,
      (text) => {
        reset();
        if (text) done(text);
        else notice("No speech detected. Try again.");
      },
      failed,
    );
  }
  const [live, set] = useState<string | null>(null);
  useEffect(
    () => () => {
      const s = current.current;
      current.current = null;
      s?.abort();
      service.current?.dispose();
    },
    [],
  );
  function start(lang: string) {
    const w = window as Window & {
      SpeechRecognition?: Engine;
      webkitSpeechRecognition?: Engine;
    };
    const Engine = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Engine)
      return notice(
        "Voice search is unavailable in this browser. Type your search instead.",
      );
    try {
      if (current.current) {
        current.current.stop();
        return;
      }
      const s = new Engine();
      current.current = s;
      s.lang = lang;
      show(false);
      let words = "";
      s.interimResults = true;
      s.onresult = (e) => {
        if (current.current === s) {
          words = Array.from(e.results, (r) => r[0].transcript)
            .join(" ")
            .trim();
          set(words);
        }
      };
      s.onerror = () => {
        if (current.current === s) {
          current.current = null;
          set(null);
          notice(
            "Could not hear you. Check microphone access or type your search.",
          );
        }
      };
      s.onend = () => {
        if (current.current !== s) return;
        current.current = null;
        set(null);
        if (words) done(words);
        else notice("No speech detected. Try again.");
      };
      set("");
      s.start();
    } catch {
      current.current = null;
      set(null);
      notice("Microphone unavailable. Try typing instead.");
    }
  }
  return (
    <>
      <button
        type="button"
        className={live === null ? "bare" : "listening"}
        aria-label={live === null ? "Voice search" : "Finish voice search"}
        aria-expanded={open}
        onClick={() => {
          if (current.current) {
            if (
              live === "Waiting for microphone…" ||
              live === "Recognizing Hindi or English…"
            )
              reset();
            else current.current.stop();
          } else show(!open);
        }}
      >
        <Mic />
      </button>
      {open && (
        <div className="voice-menu panel">
          <div className="between">
            <strong>Voice search</strong>
            <button
              type="button"
              aria-label="Close voice options"
              onClick={() => show(false)}
            >
              ×
            </button>
          </div>
          <div className="row">
            <button type="button" onClick={() => start("hi-IN")}>
              हिन्दी / Hinglish
            </button>
            <button type="button" onClick={() => start("en-IN")}>
              English
            </button>
            <button
              type="button"
              disabled={model === "loading"}
              onClick={automatic}
            >
              {model === "ready"
                ? "Speak · Auto"
                : model === "loading"
                  ? "Loading voice model…"
                  : "Enable Auto"}
            </button>
          </div>
          <small>
            Hindi and English use your browser’s speech service. Auto downloads
            a multilingual model and runtime (roughly 100 MB) and processes
            audio on this device. Search runs when you finish speaking.
          </small>
        </div>
      )}
      {live !== null && (
        <div className="wave" role="status">
          <i />
          <i />
          <i />
          <i />
          <i />
          {live || "Listening…"}
          <button type="button" onClick={reset}>
            Cancel
          </button>
        </div>
      )}
    </>
  );
}
