"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { phaseName, phaseShort, type Day } from "@/lib/types";
import { cn } from "@/lib/utils";

function rand(seed: number) {
  let t = (seed * 2654435761) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 2246822507) >>> 0;
  t ^= t >>> 13;
  return (t >>> 0) / 4294967295;
}

interface Placed {
  day: Day;
  x: number;
  y: number;
}

interface Constellation {
  phase: number;
  stars: Placed[];
  labelX: number;
}

const W = 640;
const H = 300;
const PAD_X = 14;
const TOP = 30;
const BOTTOM = 246;

/** Lay each phase out as a winding line of stars inside its own region. */
function layout(days: Day[], width: number): Constellation[] {
  const groups = new Map<number, Day[]>();
  for (const d of days) {
    const g = groups.get(d.phase) ?? [];
    g.push(d);
    groups.set(d.phase, g);
  }
  const phases = [...groups.keys()].sort((a, b) => a - b);
  const weights = phases.map((p) => Math.sqrt(groups.get(p)!.length) + 1.4);
  const totalW = weights.reduce((a, b) => a + b, 0);
  const usable = width - PAD_X * 2;
  const mid = (TOP + BOTTOM) / 2;
  let x0 = PAD_X;

  return phases.map((phase, i) => {
    const list = groups.get(phase)!;
    const regionW = (weights[i] / totalW) * usable;
    const n = list.length;
    const left = x0 + 10;
    const right = x0 + regionW - 10;
    // Best-candidate sampling spreads the stars evenly but irregularly; a
    // greedy nearest-neighbour path (leaning rightward) then traces them in
    // day order, so each phase reads as a hand-drawn constellation.
    const pts: { x: number; y: number }[] = [];
    let seed = phase * 1000 + 17;
    for (let k = 0; k < n; k++) {
      let best = { x: 0, y: 0 };
      let bestD = -1;
      for (let c = 0; c < 14; c++) {
        const cx = left + rand(seed++) * (right - left);
        const cy = TOP + rand(seed++) * (BOTTOM - TOP);
        let dmin = Infinity;
        for (const p of pts) dmin = Math.min(dmin, (p.x - cx) ** 2 + (p.y - cy) ** 2);
        if (dmin > bestD) { bestD = dmin; best = { x: cx, y: cy }; }
      }
      pts.push(best);
    }
    const order: { x: number; y: number }[] = [];
    let cur = pts.reduce((m, p) => (p.x < m.x ? p : m), pts[0]);
    const left_ = new Set(pts);
    while (left_.size) {
      left_.delete(cur);
      order.push(cur);
      let next: { x: number; y: number } | null = null;
      let score = Infinity;
      for (const p of left_) {
        const d = Math.hypot(p.x - cur.x, p.y - cur.y) - (p.x - cur.x) * 0.35 + (p.x - left) * 0.08;
        if (d < score) { score = d; next = p; }
      }
      if (!next) break;
      cur = next;
    }
    const stars = list.map((day, idx) => ({ day, x: order[idx].x, y: order[idx].y }));
    const c = { phase, stars, labelX: x0 + regionW / 2 };
    x0 += regionW;
    return c;
  });
}

const FIELD = Array.from({ length: 70 }, (_, i) => ({
  x: rand(i * 31 + 3) * W,
  y: TOP - 10 + rand(i * 17 + 11) * (BOTTOM - TOP + 20),
  r: 0.4 + rand(i * 5 + 2) * 0.6,
}));

export function Sky({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { days, dayProgress, upNext } = useStore();
  const constellations = useMemo(() => layout(days, W), [days]);

  if (!days.length) {
    return <div className={cn("aspect-[640/290] w-full animate-pulse rounded-[var(--radius-card)] bg-sky-2", className)} />;
  }

  return (
    <div className={cn("w-full select-none", className)}>
      <svg
        viewBox={`0 0 ${W} ${BOTTOM + 16}`}
        className="h-auto w-full"
        role="img"
        aria-label="Your 60-day sprint as a night sky. Each star is a day; finished days are bright."
      >
        {/* Graticule: the atlas's coordinate hairlines. */}
        {!compact &&
          [0.2, 0.4, 0.6, 0.8].map((f) => (
            <line key={`h${f}`} x1={0} x2={W} y1={TOP - 8 + (BOTTOM - TOP + 16) * f} y2={TOP - 8 + (BOTTOM - TOP + 16) * f} stroke="var(--line)" strokeWidth={0.5} strokeOpacity={0.55} />
          ))}
        {!compact &&
          constellations.slice(1).map((c) => {
            const x = c.stars.reduce((m, st) => Math.min(m, st.x), W) - 12;
            return <line key={`v${c.phase}`} x1={x} x2={x} y1={TOP - 14} y2={BOTTOM + 12} stroke="var(--line)" strokeWidth={0.5} strokeOpacity={0.55} strokeDasharray="1 4" />;
          })}
        {!compact &&
          FIELD.map((f, i) => <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="var(--ink-3)" opacity={0.22} />)}

        {constellations.map((c) => (
          <g key={c.phase}>
            {c.stars.slice(1).map((st, i) => {
              const a = c.stars[i];
              const lit = isFull(dayProgress(a.day)) && isFull(dayProgress(st.day));
              return <Edge key={st.day.day} a={a} b={st} lit={lit} />;
            })}
            {c.stars.map((st) => (
              <Star key={st.day.day} placed={st} isNext={upNext?.day === st.day.day} p={dayProgress(st.day)} />
            ))}
          </g>
        ))}
      </svg>
      <div className="relative mt-2 h-9">
        {constellations.map((c) => (
          <div
            key={c.phase}
            className="absolute top-0 -translate-x-1/2 text-center leading-tight"
            style={{ left: `${(c.labelX / W) * 100}%` }}
          >
            <p className="whitespace-nowrap text-[11px] font-medium text-ink-2 sm:text-xs">
              <span className="sm:hidden">{phaseShort(c.phase)}</span>
              <span className="hidden sm:inline">{phaseName(c.phase)}</span>
            </p>
            <p className="num whitespace-nowrap text-[11px] text-ink-3">
              {c.stars[0].day.day}–{c.stars[c.stars.length - 1].day.day}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const isFull = (p: { done: number; total: number }) => p.total > 0 && p.done === p.total;

function Edge({ a, b, lit }: { a: { x: number; y: number }; b: { x: number; y: number }; lit: boolean }) {
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={lit ? "var(--star)" : "var(--ink-3)"}
      strokeWidth={lit ? 1.1 : 0.7}
      strokeOpacity={lit ? 0.75 : 0.28}
      strokeDasharray={lit ? undefined : "2 3"}
      style={{ transition: "stroke 400ms var(--ease-out-expo), stroke-opacity 400ms var(--ease-out-expo)" }}
    />
  );
}

function Star({ placed, isNext, p, scale = 1 }: { placed: Placed; isNext: boolean; p: { done: number; total: number }; scale?: number }) {
  const frac = p.total ? p.done / p.total : 0;
  const full = isFull(p);
  const r = (2.4 + Math.min(p.total, 9) * 0.28) * scale;
  const d = placed.day;
  return (
    <Link href={`/roadmap#day-${d.day}`} className="group outline-none">
      <title>{`Day ${d.day}: ${d.topic} (${p.done}/${p.total})`}</title>
      <circle cx={placed.x} cy={placed.y} r={12 * scale} fill="transparent" />
      {isNext && <circle cx={placed.x} cy={placed.y} r={5} fill="none" stroke="var(--signal)" strokeWidth={1.2} className="next-ring" />}
      <circle
        cx={placed.x}
        cy={placed.y}
        r={r + 3.5 * scale}
        fill="var(--star)"
        opacity={full ? 0.16 : 0}
        style={{ transition: "opacity 500ms var(--ease-out-expo)" }}
      />
      <circle
        cx={placed.x}
        cy={placed.y}
        r={r}
        fill={frac > 0 ? "var(--star)" : "var(--dim-star)"}
        fillOpacity={full ? 1 : frac > 0 ? 0.35 + frac * 0.45 : 0.9}
        stroke={isNext ? "var(--signal)" : "none"}
        strokeWidth={1.2}
        style={{ transition: "fill-opacity 500ms var(--ease-out-expo), fill 500ms var(--ease-out-expo)" }}
      />
    </Link>
  );
}

const SW = 520;
const SH = 44;

/** One phase's constellation as a slim strip, for the roadmap phase headers. */
export function PhaseStrip({ phase, className }: { phase: number; className?: string }) {
  const { days, dayProgress, upNext } = useStore();
  const stars = useMemo(() => {
    const list = days.filter((d) => d.phase === phase);
    const n = list.length;
    return list.map((day, i) => ({
      day,
      x: 8 + (n > 1 ? (i / (n - 1)) * (SW - 16) : SW / 2),
      y: SH / 2 + Math.sin(i * 1.7 + phase) * 9 + (rand(day.day * 13 + 5) - 0.5) * 10,
    }));
  }, [days, phase]);
  return (
    <svg viewBox={`0 0 ${SW} ${SH}`} className={cn("w-full", className)} role="img" aria-label="Days in this phase as stars; finished days are lit">
      {stars.slice(1).map((st, i) => (
        <Edge key={st.day.day} a={stars[i]} b={st} lit={isFull(dayProgress(stars[i].day)) && isFull(dayProgress(st.day))} />
      ))}
      {stars.map((st) => (
        <Star key={st.day.day} placed={st} isNext={upNext?.day === st.day.day} p={dayProgress(st.day)} scale={0.8} />
      ))}
    </svg>
  );
}
