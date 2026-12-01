"use client";

import { AnimatePresence, motion, useDragControls, useMotionValue } from "framer-motion";
import { GripHorizontal, Maximize2, Pause, Play, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { mmss, useTimer } from "@/lib/timer";
import { cn } from "@/lib/utils";

const POS_KEY = "algoquest:focus-widget-pos:v1";
const R = 22;
const C = 2 * Math.PI * R;

/**
 * A small Pomodoro you can drag anywhere and keep open on every screen.
 * It shares one clock with the Focus page.
 */
export function FocusWidget() {
  const pathname = usePathname();
  const { mode, running, remaining, progress, note, start, pause, reset, widgetOpen, setWidgetOpen } = useTimer();
  const bounds = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY) ?? "null") as { x: number; y: number } | null;
      if (p) {
        x.set(p.x);
        y.set(p.y);
      }
    } catch {
      /* ignore */
    }
  }, [x, y]);

  const savePos = () => {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify({ x: x.get(), y: y.get() }));
    } catch {
      /* ignore */
    }
  };

  // Arrow keys move the widget when its handle has focus.
  const nudge = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    x.set(x.get() + d[0]);
    y.set(y.get() + d[1]);
    savePos();
  };

  const visible = widgetOpen && pathname !== "/focus" && pathname !== "/auth";
  const isFocus = mode === "focus";
  const accent = isFocus ? "var(--star)" : "var(--signal)";

  return (
    <div ref={bounds} className="pointer-events-none fixed inset-x-3 bottom-[76px] top-[64px] z-40 md:inset-x-5 md:bottom-5">
      <AnimatePresence>
        {visible && (
          <motion.div
            key="focus-widget"
            drag
            dragListener={false}
            dragControls={controls}
            dragConstraints={bounds}
            dragElastic={0}
            dragMomentum={false}
            onDragEnd={savePos}
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Floating focus timer"
            className="pointer-events-auto absolute bottom-0 right-0 w-[232px] overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-sky-2 shadow-[0_12px_32px_-8px_oklch(0.1_0.04_264/0.7)]"
          >
            <div className="flex items-center gap-1 border-b border-line bg-sky-3/60 pl-1 pr-1">
              <button
                type="button"
                onPointerDown={(e) => controls.start(e)}
                onKeyDown={nudge}
                aria-label="Move timer (drag, or use arrow keys)"
                className="flex flex-1 cursor-grab touch-none items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-semibold text-ink-2 active:cursor-grabbing"
              >
                <GripHorizontal className="size-4 text-ink-3" />
                {isFocus ? "Focus" : "Break"}
              </button>
              <Link
                href="/focus"
                aria-label="Open the full focus page"
                className="rounded-md p-1.5 text-ink-3 hover:bg-sky-3 hover:text-ink"
              >
                <Maximize2 className="size-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setWidgetOpen(false)}
                aria-label="Close floating timer"
                className="rounded-md p-1.5 text-ink-3 hover:bg-sky-3 hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3 px-3 py-3">
              <svg viewBox="0 0 56 56" className="size-14 shrink-0 -rotate-90" aria-hidden>
                <circle cx="28" cy="28" r={R} fill="none" stroke="var(--sky-3)" strokeWidth="4" />
                <circle
                  cx="28"
                  cy="28"
                  r={R}
                  fill="none"
                  stroke={accent}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${progress * C} ${C}`}
                />
              </svg>
              <div className="min-w-0 flex-1">
                <p className="num text-[1.75rem] font-bold leading-none tracking-tight">{mmss(remaining)}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={running ? pause : start}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-xs font-semibold transition-colors duration-150",
                      isFocus ? "bg-star text-star-ink hover:bg-[oklch(0.9_0.12_84)]" : "bg-signal text-sky hover:bg-[oklch(0.8_0.11_238)]"
                    )}
                  >
                    {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                    {running ? "Pause" : "Start"}
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    aria-label="Reset timer"
                    className="inline-flex size-8 items-center justify-center rounded-[10px] text-ink-3 hover:bg-sky-3 hover:text-ink"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
            {note && (
              <p role="status" className={cn("border-t border-line px-3 py-2 text-xs", note.tone === "warn" ? "text-medium" : "text-ink-2")}>
                {note.text}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
