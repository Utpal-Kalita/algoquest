"use client";

import { ArrowRight, Flame, PlayCircle, Code2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Held } from "@/components/held";
import { DualRing } from "@/components/ring";
import { Sky } from "@/components/sky";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { dailyMessage, greeting } from "@/lib/motivation";
import { useStore } from "@/lib/store";
import { DIFFICULTY_LABEL, levelFloorXp, phaseName } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEVEL_TITLES = [
  "Beginner",
  "Apprentice",
  "Problem Solver",
  "Algorithm Explorer",
  "Code Warrior",
  "Pattern Master",
  "Interview Ready",
  "Algorithm Architect",
];

export default function Dashboard() {
  const { days, contentStatus, contentError, reloadContent, upNext, dayProgress, isDone, stats, dashboard, isGuest, session } =
    useStore();
  const [hello, setHello] = useState("Welcome back");
  useEffect(() => setHello(greeting()), []);

  const totals = useMemo(() => {
    let vt = 0, vd = 0, pt = 0, pd = 0;
    for (const d of days) {
      for (const v of d.content_videos) { vt++; if (isDone("video", v.id)) vd++; }
      for (const p of d.content_problems) { pt++; if (isDone("problem", p.id)) pd++; }
    }
    return { vt, vd, pt, pd };
  }, [days, isDone]);

  const daysDone = useMemo(
    () => days.filter((d) => { const p = dayProgress(d); return p.total > 0 && p.done === p.total; }).length,
    [days, dayProgress]
  );

  const msg = useMemo(
    () =>
      dailyMessage({
        streak: stats?.streak_current ?? 0,
        lastActive: stats?.last_active_date ?? dashboard?.stats?.last_active_date ?? null,
        fractionDone: totals.vt + totals.pt ? (totals.vd + totals.pd) / (totals.vt + totals.pt) : 0,
      }),
    [stats, dashboard, totals]
  );

  const name = (session?.user.user_metadata?.display_name as string | undefined) ?? session?.user.email?.split("@")[0];

  if (contentStatus === "error") {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-xl font-semibold">The sky didn't load</h1>
        <p className="mt-2 text-ink-2">{contentError}</p>
        <Button className="mt-6" onClick={() => void reloadContent()}>Try again</Button>
      </div>
    );
  }

  const up = upNext;
  const upP = up ? dayProgress(up) : null;
  const upItems = up
    ? [
        ...up.content_videos.filter((v) => !isDone("video", v.id)).map((v) => ({ k: `v${v.id}`, kind: "video" as const, title: v.title, meta: "Lecture" })),
        ...up.content_problems.filter((p) => !isDone("problem", p.id)).map((p) => ({ k: `p${p.id}`, kind: "problem" as const, title: p.title, meta: DIFFICULTY_LABEL[p.difficulty] })),
      ]
    : [];

  const level = stats?.level ?? 1;
  const floor = levelFloorXp(level);
  const next = levelFloorXp(level + 1);
  const xp = stats?.xp ?? 0;

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        <div className="flex flex-col">
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-balance sm:text-3xl">
            {hello}
            {name ? `, ${name}` : ""}.
          </h1>
          <figure className="mt-3 max-w-[52ch]">
            <blockquote className="text-[15px] leading-relaxed text-ink-2">{msg.text}</blockquote>
            <figcaption className="mt-1.5 text-xs text-ink-3">{msg.why}</figcaption>
          </figure>

          <div className="mt-6 flex-1 rounded-[var(--radius-card)] border border-line bg-sky-2 p-5">
            {contentStatus === "loading" ? (
              <div className="space-y-3" aria-busy>
                <div className="h-4 w-24 animate-pulse rounded bg-sky-3" />
                <div className="h-6 w-3/4 animate-pulse rounded bg-sky-3" />
                <div className="h-2 w-full animate-pulse rounded bg-sky-3" />
              </div>
            ) : up && upP ? (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-sm font-semibold text-star">Up next · Day {up.day}</h2>
                  <span className="num text-xs text-ink-3">{phaseName(up.phase)}</span>
                </div>
                <p className="mt-1.5 text-xl font-semibold leading-snug tracking-tight text-balance">{up.topic}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={(upP.done / upP.total) * 100} aria-label={`Day ${up.day} progress`} />
                  <span className="num shrink-0 text-sm text-ink-2">
                    {upP.done}/{upP.total}
                  </span>
                </div>
                <ul className="mt-4 space-y-2">
                  {upItems.slice(0, 3).map((it) => (
                    <li key={it.k} className="flex items-center gap-2.5 text-sm">
                      {it.kind === "video" ? (
                        <PlayCircle className="size-4 shrink-0 text-ink-3" />
                      ) : (
                        <Code2 className="size-4 shrink-0 text-ink-3" />
                      )}
                      <span className="truncate text-ink">{it.title}</span>
                      <span className="ml-auto shrink-0 text-xs text-ink-3">{it.meta}</span>
                    </li>
                  ))}
                  {upItems.length > 3 && <li className="text-xs text-ink-3">+{upItems.length - 3} more</li>}
                </ul>
                <Button asChild variant="primary" size="lg" className="mt-5 w-full sm:w-auto">
                  <Link href={`/roadmap#day-${up.day}`}>
                    Continue day {up.day} <ArrowRight />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <h2 className="text-sm font-semibold text-star">Sprint complete</h2>
                <p className="mt-1.5 text-xl font-semibold">Every star is lit. Keep your revision queue clear.</p>
                <Button asChild variant="primary" className="mt-5">
                  <Link href="/revision">Open revision</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-[var(--radius-card)] border border-line bg-[radial-gradient(120%_90%_at_70%_0%,oklch(0.22_0.05_265),var(--sky)_70%)] p-3 sm:p-5">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-sm font-semibold text-ink">Your sprint sky</h2>
            <span className="num text-xs text-ink-3">
              {daysDone} of {days.length || 60} days lit
            </span>
          </div>
          <div className="flex flex-1 items-center"><Sky className="mt-2" /></div>
        </div>
      </section>

      <section aria-label="Progress" className="grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-sky-2 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.4fr_1fr]">
        <div className="border-b border-line p-5 sm:border-r lg:border-b-0">
          {isGuest ? (
            <>
              <h3 className="text-sm text-ink-2">Level</h3>
              <p className="mt-1 text-base font-semibold">XP and levels are earned on your account.</p>
              <Link href="/auth" className="mt-2 inline-block text-sm font-semibold text-signal hover:underline">
                Sign in to start earning
              </Link>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm text-ink-2">Level <Held value={level} className="font-semibold text-ink" /></h3>
                <span className="text-sm font-semibold text-ink">{LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1]}</span>
              </div>
              <p className="mt-1 text-2xl font-bold tracking-tight">
                <Held value={xp} /> <span className="text-sm font-medium text-ink-3">XP</span>
              </p>
              <Progress className="mt-3" value={((xp - floor) / (next - floor)) * 100} aria-label="Progress to next level" />
              <p className="num mt-2 text-xs text-ink-3">{(next - xp).toLocaleString("en-IN")} XP to level {level + 1}</p>
            </>
          )}
        </div>

        <div className="border-b border-line p-5 lg:border-b-0 lg:border-r">
          <h3 className="text-sm text-ink-2">Streak</h3>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Flame className={cn("size-5", (stats?.streak_current ?? 0) > 0 ? "text-star" : "text-ink-3")} />
            <Held value={stats?.streak_current ?? 0} />
            <span className="text-sm font-medium text-ink-3">{stats?.streak_current === 1 ? "day" : "days"}</span>
          </p>
          <p className="num mt-3 text-xs text-ink-3">Best: {stats?.streak_best ?? dashboard?.stats?.streak_best ?? 0} days</p>
        </div>

        <div className="flex items-center gap-5 border-b border-line p-5 sm:border-b-0 sm:border-r">
          <DualRing outer={totals.vt ? totals.vd / totals.vt : 0} inner={totals.pt ? totals.pd / totals.pt : 0} size={96} />
          <dl className="space-y-2.5 text-sm">
            <div>
              <dt className="flex items-center gap-2 text-ink-2"><span className="size-2 rounded-full bg-star" />Lectures</dt>
              <dd className="num mt-0.5 font-semibold">{totals.vd} <span className="font-normal text-ink-3">/ {totals.vt}</span></dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-ink-2"><span className="size-2 rounded-full bg-signal" />Problems</dt>
              <dd className="num mt-0.5 font-semibold">{totals.pd} <span className="font-normal text-ink-3">/ {totals.pt}</span></dd>
            </div>
          </dl>
        </div>

        <Link href="/revision" className="group flex flex-col p-5 transition-colors hover:bg-sky-3">
          <h3 className="flex items-center gap-2 text-sm text-ink-2"><RotateCcw className="size-4" />Revision</h3>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            <span className="num">{isGuest ? "–" : dashboard?.revisions_due ?? 0}</span>{" "}
            <span className="text-sm font-medium text-ink-3">due today</span>
          </p>
          <span className="mt-auto pt-3 text-sm font-semibold text-signal group-hover:underline">Open queue</span>
        </Link>
      </section>

      {up?.note && (
        <p className="max-w-[72ch] text-sm leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">Day {up.day} tip.</span> {up.note}
        </p>
      )}
    </div>
  );
}
