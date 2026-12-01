"use client";

import { PictureInPicture2, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { BREAK_MIN, FOCUS_MIN, mmss, useTimer } from "@/lib/timer";
import { cn } from "@/lib/utils";

export default function FocusPage() {
  const { upNext } = useStore();
  const { mode, running, remaining, total, progress: frac, sessions, note, start, pause, reset, switchMode, setWidgetOpen } = useTimer();

  useEffect(() => {
    document.title = running ? `${mmss(remaining)} · ${mode === "focus" ? "Focus" : "Break"} · AlgoQuest` : "Focus · AlgoQuest";
    return () => {
      document.title = "AlgoQuest";
    };
  }, [running, remaining, mode]);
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
            aria-selected={mode === m}
            onClick={() => switchMode(m)}
            className={cn(
              "rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors duration-150",
              mode === m ? "bg-sky-3 text-ink" : "text-ink-3 hover:text-ink"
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
            stroke={mode === "focus" ? "var(--star)" : "var(--signal)"}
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
          <span className="mt-2 text-sm text-ink-3">{mode === "focus" ? (running ? "Focusing" : "Ready to focus") : "Break"}</span>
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
            <Play /> {remaining < total ? "Resume" : "Start"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => switchMode(mode === "focus" ? "break" : "focus")}
          aria-label={mode === "focus" ? "Skip to break" : "Skip to focus"}
        >
          <SkipForward />
        </Button>
      </div>
      <Button variant="link" size="sm" className="mt-4 text-sm" onClick={() => setWidgetOpen(true)}>
        <PictureInPicture2 /> Pop out a floating timer
      </Button>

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
