"use client";

import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import type { Stats } from "@/lib/types";
import { cn } from "@/lib/utils";

const FOCUS_MIN = 25;
const BREAK_MIN = 5;
const KEY = "algoquest:focus:v1";

type Mode = "focus" | "break";
interface TimerState {
  mode: Mode;
  /** epoch ms when the running period ends; null when paused/idle */
  endAt: number | null;
  /** remaining ms while paused/idle */
  remaining: number;
}

const fresh = (mode: Mode): TimerState => ({
  mode,
  endAt: null,
  remaining: (mode === "focus" ? FOCUS_MIN : BREAK_MIN) * 60_000,
});

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export default function FocusPage() {
  const { upNext, isGuest, applyStats } = useStore();
  const [t, setT] = useState<TimerState>(fresh("focus"));
  const [now, setNow] = useState(() => Date.now());
  const [sessions, setSessions] = useState(0);
  const [note, setNote] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const loaded = useRef(false);
  const finishing = useRef(false);

  // Restore across reloads, so a phone tab that sleeps doesn't lose the session.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setT(JSON.parse(raw) as TimerState);
    } catch { /* ignore */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch { /* ignore */ }
  }, [t]);

  useEffect(() => {
    if (!t.endAt) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [t.endAt]);

  const remaining = t.endAt ? t.endAt - now : t.remaining;
  const total = (t.mode === "focus" ? FOCUS_MIN : BREAK_MIN) * 60_000;
  const running = t.endAt !== null;

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    if (t.mode === "focus") {
      setSessions((n) => n + 1);
      if (supabase && !isGuest) {
        const { data, error } = await supabase.rpc("log_pomodoro", { p_minutes: FOCUS_MIN, p_day: upNext?.day ?? null });
        if (error) setNote({ text: `Session finished, but it couldn't be logged: ${error.message}`, tone: "warn" });
        else {
          applyStats(data as Stats);
          setNote({ text: "Session logged. Take five.", tone: "ok" });
        }
      } else {
        setNote({ text: "Session finished. Sign in to log sessions and earn XP.", tone: "warn" });
      }
      setT(fresh("break"));
    } else {
      setNote({ text: "Break over. Ready for the next one?", tone: "ok" });
      setT(fresh("focus"));
    }
    finishing.current = false;
  }, [t.mode, isGuest, upNext, applyStats]);

  useEffect(() => {
    if (running && remaining <= 0) void finish();
  }, [running, remaining, finish]);

  useEffect(() => {
    document.title = running ? `${mmss(remaining)} · ${t.mode === "focus" ? "Focus" : "Break"} · AlgoQuest` : "Focus · AlgoQuest";
    return () => { document.title = "AlgoQuest"; };
  }, [running, remaining, t.mode]);

  const start = () => { setNote(null); setNow(Date.now()); setT((s) => ({ ...s, endAt: Date.now() + s.remaining })); };
  const pause = () => setT((s) => ({ ...s, endAt: null, remaining: Math.max(0, (s.endAt ?? 0) - Date.now()) }));
  const reset = () => { setNote(null); setT(fresh(t.mode)); };
  const switchMode = (m: Mode) => { setNote(null); setT(fresh(m)); };

  const frac = 1 - Math.max(0, remaining) / total;
  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center text-center">
      <h1 className="sr-only">Focus timer</h1>
      <div role="tablist" aria-label="Timer mode" className="inline-flex rounded-xl border border-line bg-sky-2 p-1">
        {(["focus", "break"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={t.mode === m}
            onClick={() => switchMode(m)}
            className={cn(
              "rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors duration-150",
              t.mode === m ? "bg-sky-3 text-ink" : "text-ink-3 hover:text-ink"
            )}
          >
            {m === "focus" ? `Focus ${FOCUS_MIN}` : `Break ${BREAK_MIN}`}
          </button>
        ))}
      </div>

      <div className="relative mt-8 aspect-square w-full max-w-[340px]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--sky-3)" strokeWidth="2.5" />
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={t.mode === "focus" ? "var(--star)" : "var(--signal)"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${frac * C} ${C}`}
          />
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const r1 = i % 5 === 0 ? 40 : 41.5;
            return (
              <line
                key={i}
                x1={50 + Math.cos(a) * r1}
                y1={50 + Math.sin(a) * r1}
                x2={50 + Math.cos(a) * 43}
                y2={50 + Math.sin(a) * 43}
                stroke="var(--line-strong)"
                strokeWidth={i % 5 === 0 ? 0.6 : 0.35}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-6xl font-bold tracking-tight sm:text-7xl" aria-live="off">{mmss(remaining)}</span>
          <span className="mt-2 text-sm text-ink-3">{t.mode === "focus" ? (running ? "Focusing" : "Ready to focus") : "Break"}</span>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={reset} aria-label="Reset timer">
          <RotateCcw />
        </Button>
        {running ? (
          <Button variant="primary" size="lg" className="min-w-36" onClick={pause}>
            <Pause /> Pause
          </Button>
        ) : (
          <Button variant="primary" size="lg" className="min-w-36" onClick={start}>
            <Play /> {t.remaining < total ? "Resume" : "Start"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => switchMode(t.mode === "focus" ? "break" : "focus")}
          aria-label={t.mode === "focus" ? "Skip to break" : "Skip to focus"}
        >
          <SkipForward />
        </Button>
      </div>

      <p role="status" className={cn("mt-5 min-h-6 text-sm", note?.tone === "warn" ? "text-medium" : "text-ink-2")}>
        {note?.text}
      </p>

      <div className="mt-6 w-full rounded-[var(--radius-card)] border border-line bg-sky-2 px-5 py-4 text-left">
        {upNext ? (
          <p className="font-semibold">
            Working on{" "}
            <Link href={`/roadmap#day-${upNext.day}`} className="text-ink hover:text-signal hover:underline">
              Day {upNext.day} · {upNext.topic}
            </Link>
          </p>
        ) : (
          <p className="font-semibold">Free study</p>
        )}
        <p className="num mt-2 text-sm text-ink-2">
          {sessions} {sessions === 1 ? "session" : "sessions"} this visit · each full 25 minutes earns XP
        </p>
      </div>
    </div>
  );
}
