"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "./store";
import { supabase } from "./supabase";
import type { Stats } from "./types";

export const FOCUS_MIN = 25;
export const BREAK_MIN = 5;
const KEY = "algoquest:focus:v1";
const WIDGET_KEY = "algoquest:focus-widget:v1";

export type Mode = "focus" | "break";

interface TimerState {
  mode: Mode;
  /** epoch ms when the running period ends; null when paused or idle */
  endAt: number | null;
  /** remaining ms while paused or idle */
  remaining: number;
}

export interface TimerNote {
  text: string;
  tone: "ok" | "warn";
}

interface TimerValue {
  mode: Mode;
  running: boolean;
  remaining: number;
  total: number;
  /** 0..1 of the current period elapsed */
  progress: number;
  sessions: number;
  note: TimerNote | null;
  start: () => void;
  pause: () => void;
  reset: () => void;
  switchMode: (m: Mode) => void;
  widgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
}

const TimerContext = createContext<TimerValue | null>(null);

const periodMs = (m: Mode) => (m === "focus" ? FOCUS_MIN : BREAK_MIN) * 60_000;
const fresh = (mode: Mode): TimerState => ({ mode, endAt: null, remaining: periodMs(mode) });

export const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * One Pomodoro clock for the whole app, so the Focus page and the floating
 * widget always agree, and a session finishes (and is logged) wherever you are.
 */
export function TimerProvider({ children }: { children: ReactNode }) {
  const { upNext, isGuest, applyStats } = useStore();
  const [t, setT] = useState<TimerState>(fresh("focus"));
  const [now, setNow] = useState(() => Date.now());
  const [sessions, setSessions] = useState(0);
  const [note, setNote] = useState<TimerNote | null>(null);
  const [widgetOpen, setWidgetOpenState] = useState(false);
  const loaded = useRef(false);
  const finishing = useRef(false);

  // Restore across reloads so a phone tab that sleeps doesn't lose the session.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setT(JSON.parse(raw) as TimerState);
      setWidgetOpenState(localStorage.getItem(WIDGET_KEY) === "open");
    } catch {
      /* storage unavailable */
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(t));
    } catch {
      /* ignore */
    }
  }, [t]);

  const setWidgetOpen = useCallback((open: boolean) => {
    setWidgetOpenState(open);
    try {
      localStorage.setItem(WIDGET_KEY, open ? "open" : "closed");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!t.endAt) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [t.endAt]);

  const remaining = t.endAt ? Math.max(0, t.endAt - now) : t.remaining;
  const running = t.endAt !== null;
  const total = periodMs(t.mode);

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    if (t.mode === "focus") {
      setSessions((n) => n + 1);
      setT(fresh("break"));
      if (supabase && !isGuest) {
        const { data, error } = await supabase.rpc("log_pomodoro", {
          p_minutes: FOCUS_MIN,
          p_day: upNext?.day ?? null,
        });
        if (error) setNote({ text: `Session finished, but it couldn't be logged: ${error.message}`, tone: "warn" });
        else {
          applyStats(data as Stats);
          setNote({ text: "Session logged. Take five.", tone: "ok" });
        }
      } else {
        setNote({ text: "Session finished. Sign in to log sessions and earn XP.", tone: "warn" });
      }
    } else {
      setT(fresh("focus"));
      setNote({ text: "Break over. Ready for the next one?", tone: "ok" });
    }
    finishing.current = false;
  }, [t.mode, isGuest, upNext, applyStats]);

  useEffect(() => {
    if (running && t.endAt !== null && now >= t.endAt) void finish();
  }, [running, now, t.endAt, finish]);

  const start = useCallback(() => {
    setNote(null);
    setT((s) => ({ ...s, endAt: Date.now() + s.remaining }));
  }, []);
  const pause = useCallback(
    () => setT((s) => ({ ...s, endAt: null, remaining: Math.max(0, (s.endAt ?? 0) - Date.now()) })),
    []
  );
  const reset = useCallback(() => {
    setNote(null);
    setT((s) => fresh(s.mode));
  }, []);
  const switchMode = useCallback((m: Mode) => {
    setNote(null);
    setT(fresh(m));
  }, []);

  return (
    <TimerContext.Provider
      value={{
        mode: t.mode,
        running,
        remaining,
        total,
        progress: 1 - remaining / total,
        sessions,
        note,
        start,
        pause,
        reset,
        switchMode,
        widgetOpen,
        setWidgetOpen,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const v = useContext(TimerContext);
  if (!v) throw new Error("useTimer must be used inside TimerProvider");
  return v;
}
