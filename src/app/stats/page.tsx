"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type { XpPoint } from "./xp-chart";

const XpChart = dynamic(() => import("./xp-chart").then((m) => m.XpChart), {
  ssr: false,
  loading: () => <div className="h-[240px] animate-pulse rounded-lg bg-sky-3/50" />,
});

interface ActivityRow { day_date: string; xp_earned: number; items_done: number }
interface XpEvent { amount: number; reason: string; created_at: string }

const REASON_LABEL: Record<string, string> = {
  video_done: "Lectures",
  problem_done: "Problems",
  day_complete: "Day bonuses",
  revision_done: "Revisions",
  pomodoro: "Focus sessions",
};

const WEEKS = 52;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** 0 = no activity; 1..4 = quartiles of the user's own busiest day. */
function bucket(xp: number, max: number) {
  if (xp <= 0) return 0;
  return Math.min(4, Math.ceil((xp / Math.max(max, 1)) * 4));
}
const CELL = ["bg-sky-3", "bg-star/25", "bg-star/45", "bg-star/70", "bg-star"];

export default function StatsPage() {
  const { session, isGuest, authReady, stats } = useStore();
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [events, setEvents] = useState<XpEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const heatRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setStatus("loading");
    const [a, e] = await Promise.all([
      supabase.from("daily_activity").select("day_date, xp_earned, items_done").order("day_date"),
      supabase.from("xp_events").select("amount, reason, created_at").order("created_at"),
    ]);
    if (a.error || e.error) {
      setError((a.error ?? e.error)!.message);
      setStatus("error");
      return;
    }
    setActivity(a.data as ActivityRow[]);
    setEvents(e.data as XpEvent[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    if (session) void load();
  }, [session, load]);

  const grid = useMemo(() => {
    const byDate = new Map(activity.map((r) => [r.day_date, r]));
    const max = Math.max(0, ...activity.map((r) => r.xp_earned));
    const today = new Date();
    const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - (WEEKS * 7 - 1) - end.getUTCDay()); // align to Sunday
    const weeks: { date: string; xp: number; items: number; future: boolean }[][] = [];
    for (let d = new Date(start), i = 0; d <= end || d.getUTCDay() !== 0; d.setUTCDate(d.getUTCDate() + 1), i++) {
      if (i % 7 === 0) weeks.push([]);
      const key = iso(d);
      const r = byDate.get(key);
      weeks[weeks.length - 1].push({ date: key, xp: r?.xp_earned ?? 0, items: r?.items_done ?? 0, future: d > end });
    }
    return { weeks, max };
  }, [activity]);

  // On narrow screens the heatmap scrolls; start at the most recent weeks.
  useEffect(() => {
    const el = heatRef.current?.parentElement;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [status]);

  const xpSeries = useMemo<XpPoint[]>(() => {
    const byDay = new Map<string, number>();
    for (const e of events) {
      const k = e.created_at.slice(0, 10);
      byDay.set(k, (byDay.get(k) ?? 0) + e.amount);
    }
    let total = 0;
    return [...byDay.entries()].map(([date, gained]) => ({ date, gained, total: (total += gained) }));
  }, [events]);

  const byReason = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of events) m.set(e.reason, (m.get(e.reason) ?? 0) + e.amount);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [events]);
  const totalXp = byReason.reduce((s, [, v]) => s + v, 0);
  const activeDays = activity.filter((a) => a.xp_earned > 0).length;

  if (authReady && isGuest) {
    return (
      <div className="max-w-3xl">
        <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Stats</h1>
        <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-sky-2 p-6">
          <p className="font-semibold">Your activity history lives on your account.</p>
          <p className="mt-1 text-sm text-ink-2">Sign in to see your heatmap and XP history.</p>
          <Button asChild variant="primary" className="mt-4"><Link href="/auth">Sign in</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Stats</h1>
        <p className="num mt-1 text-ink-2">
          {status === "ready" ? `${activeDays} active ${activeDays === 1 ? "day" : "days"}${stats ? ` · ${stats.xp.toLocaleString("en-IN")} XP · level ${stats.level}` : ""}` : " "}
        </p>
      </div>

      {status === "error" && (
        <div>
          <p className="text-ink-2">{error}</p>
          <Button className="mt-3" onClick={() => void load()}>Try again</Button>
        </div>
      )}

      <section aria-labelledby="heat" className="rounded-[var(--radius-card)] border border-line bg-sky-2 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="heat" className="font-semibold">Activity, last {WEEKS} weeks</h2>
          <div className="flex items-center gap-1.5 text-xs text-ink-3" aria-hidden>
            Less {CELL.map((c) => <span key={c} className={cn("size-3 rounded-[3px]", c)} />)} More
          </div>
        </div>
        <div className="mt-4 overflow-x-auto pb-1">
          {status === "loading" ? (
            <div className="h-[118px] animate-pulse rounded-lg bg-sky-3/50" />
          ) : (
            <div
              ref={heatRef}
              className="grid min-w-[640px] grid-flow-col grid-rows-7 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${grid.weeks.length}, minmax(0, 1fr))` }}
              role="img"
              aria-label={`Daily activity heatmap: ${activeDays} active days in the last ${WEEKS} weeks`}
            >
              {grid.weeks.flat().map((c) => (
                <div
                  key={c.date}
                  title={c.future ? undefined : `${new Date(c.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · ${c.xp} XP · ${c.items} items`}
                  className={cn("aspect-square rounded-[3px]", c.future ? "invisible" : CELL[bucket(c.xp, grid.max)])}
                />
              ))}
            </div>
          )}
        </div>
        {status === "ready" && activeDays === 0 && (
          <p className="mt-3 text-sm text-ink-2">No activity yet. Tick your first lecture and today's square lights up.</p>
        )}
      </section>

      <section aria-labelledby="xph" className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[var(--radius-card)] border border-line bg-sky-2 p-5">
          <h2 id="xph" className="font-semibold">Total XP over time</h2>
          <div className="mt-4">
            {status === "ready" && xpSeries.length === 0 ? (
              <p className="flex h-[240px] items-center justify-center text-sm text-ink-2">Your XP curve starts with your first finished item.</p>
            ) : status === "ready" ? (
              <XpChart data={xpSeries} />
            ) : (
              <div className="h-[240px] animate-pulse rounded-lg bg-sky-3/50" />
            )}
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-sky-2 p-5">
          <h2 className="font-semibold">Where XP came from</h2>
          {byReason.length ? (
            <table className="num mt-4 w-full text-sm">
              <tbody>
                {byReason.map(([reason, xp]) => (
                  <tr key={reason} className="border-b border-line/60 last:border-0">
                    <td className="py-2.5 text-ink-2">{REASON_LABEL[reason] ?? reason}</td>
                    <td className="py-2.5 text-right font-semibold">{xp.toLocaleString("en-IN")}</td>
                    <td className="w-14 py-2.5 text-right text-ink-3">{Math.round((xp / totalXp) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-sm text-ink-2">{status === "loading" ? "Loading…" : "Nothing yet."}</p>
          )}
        </div>
      </section>
    </div>
  );
}
