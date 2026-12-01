"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { phaseName, type Day } from "@/lib/types";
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
  y: rand(i * 17 + 11) * (H - 30),
  r: 0.4 + rand(i * 5 + 2) * 0.6,
}));

export function Sky({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { days, dayProgress, upNext } = useStore();
  const constellations = useMemo(() => layout(days, W), [days]);

  if (!days.length) {
    return <div className={cn("aspect-[640/300] w-full animate-pulse rounded-[var(--radius-card)] bg-sky-2", className)} />;
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-auto w-full select-none", className)}
      role="img"
      aria-label="Your 60-day sprint as a night sky. Each star is a day; finished days are bright."
    >
      {!compact &&
        FIELD.map((f, i) => <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="var(--ink-3)" opacity={0.22} />)}

      {constellations.map((c) => (
        <g key={c.phase}>
          {c.stars.slice(1).map((s, i) => {
            const a = c.stars[i];
            const aDone = dayProgress(a.day);
            const bDone = dayProgress(s.day);
            const lit = aDone.total > 0 && aDone.done === aDone.total && bDone.done === bDone.total;
            return (
              <line
                key={s.day.day}
                x1={a.x}
                y1={a.y}
                x2={s.x}
                y2={s.y}
                stroke={lit ? "var(--star)" : "var(--ink-3)"}
                strokeWidth={lit ? 1.1 : 0.7}
                strokeOpacity={lit ? 0.75 : 0.28}
                strokeDasharray={lit ? undefined : "2 3"}
              />
            );
          })}
          {c.stars.map((s) => {
            const p = dayProgress(s.day);
            const frac = p.total ? p.done / p.total : 0;
            const full = p.total > 0 && frac === 1;
            const isNext = upNext?.day === s.day.day;
            const r = 2.4 + Math.min(p.total, 9) * 0.28;
            return (
              <Link key={s.day.day} href={`/roadmap#day-${s.day.day}`} className="group outline-none">
                <title>{`Day ${s.day.day}: ${s.day.topic} (${p.done}/${p.total})`}</title>
                <circle cx={s.x} cy={s.y} r={12} fill="transparent" />
                {isNext && (
                  <circle cx={s.x} cy={s.y} r={5} fill="none" stroke="var(--signal)" strokeWidth={1.2} className="next-ring" />
                )}
                {full && <circle cx={s.x} cy={s.y} r={r + 3.5} fill="var(--star)" opacity={0.14} />}
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={r}
                  fill={full ? "var(--star)" : frac > 0 ? "var(--star)" : "var(--dim-star)"}
                  fillOpacity={full ? 1 : frac > 0 ? 0.35 + frac * 0.45 : 0.9}
                  stroke={isNext ? "var(--signal)" : "none"}
                  strokeWidth={1.2}
                  className="transition-[r] duration-200 group-hover:[r:5.5] group-focus-visible:[r:5.5]"
                />
              </Link>
            );
          })}
          <text
            x={c.labelX}
            y={H - 18}
            textAnchor="middle"
            fill="var(--ink-3)"
            fontSize={11}
            fontWeight={500}
          >
            {phaseName(c.phase)}
          </text>
          <text x={c.labelX} y={H - 5} textAnchor="middle" fill="var(--ink-3)" fontSize={9.5} opacity={0.8} className="num">
            {`Days ${c.stars[0].day.day}–${c.stars[c.stars.length - 1].day.day}`}
          </text>
        </g>
      ))}
    </svg>
  );
}
