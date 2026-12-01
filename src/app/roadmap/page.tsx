"use client";

import { BookOpen, ChevronDown, Code2, ExternalLink, PlayCircle, Search, CheckCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Held } from "@/components/held";
import { PhaseStrip } from "@/components/sky";
import { useStore } from "@/lib/store";
import { DIFFICULTY_LABEL, leetcodeUrl, phaseName, youtubeUrl, type Day, type Difficulty } from "@/lib/types";
import { cn } from "@/lib/utils";

const DIFF_CLASS: Record<Difficulty, string> = {
  E: "text-easy border-easy/35",
  M: "text-medium border-medium/35",
  H: "text-hard border-hard/35",
};

export default function RoadmapPage() {
  const { days, contentStatus, contentError, reloadContent, dayProgress, upNext } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<number>>(new Set());

  // Open the day named in the URL hash (or the next day) once content arrives.
  useEffect(() => {
    if (!days.length) return;
    const m = /^#day-(\d+)$/.exec(window.location.hash);
    const target = m ? Number(m[1]) : upNext?.day;
    if (!target) return;
    setOpen((s) => new Set(s).add(target));
    if (m) requestAnimationFrame(() => document.getElementById(`day-${target}`)?.scrollIntoView({ block: "start" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days.length]);

  const query = q.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!query) return days;
    return days.filter(
      (d) =>
        String(d.day) === query ||
        d.topic.toLowerCase().includes(query) ||
        d.content_videos.some((v) => v.title.toLowerCase().includes(query)) ||
        d.content_problems.some((p) => p.title.toLowerCase().includes(query))
    );
  }, [days, query]);

  const phases = useMemo(() => {
    const m = new Map<number, Day[]>();
    for (const d of filtered) m.set(d.phase, [...(m.get(d.phase) ?? []), d]);
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const allPhaseProgress = (phase: number) => {
    let done = 0, total = 0;
    for (const d of days) if (d.phase === phase) { const p = dayProgress(d); done += p.done; total += p.total; }
    return { done, total };
  };

  const toggleOpen = (n: number) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Roadmap</h1>
          <p className="mt-1 text-ink-2">Sixty days, four constellations. Tick items as you finish them.</p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search the roadmap</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search topics, problems, day number"
            className="pl-9"
          />
        </label>
      </div>

      {contentStatus === "loading" && (
        <div className="mt-8 space-y-3" aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-[var(--radius-card)] bg-sky-2" />
          ))}
        </div>
      )}
      {contentStatus === "error" && (
        <div className="mt-10 text-center">
          <p className="text-ink-2">{contentError}</p>
          <Button className="mt-4" onClick={() => void reloadContent()}>Try again</Button>
        </div>
      )}
      {contentStatus === "ready" && !filtered.length && (
        <div className="mt-12 text-center">
          <p className="font-semibold">Nothing matches “{q}”.</p>
          <p className="mt-1 text-sm text-ink-2">Try a pattern name like “sliding window”, a problem title, or a day number.</p>
          <Button variant="ghost" className="mt-3" onClick={() => setQ("")}>Clear search</Button>
        </div>
      )}

      <div className="mt-8 space-y-10">
        {phases.map(([phase, list]) => {
          const pp = allPhaseProgress(phase);
          return (
            <section key={phase} aria-labelledby={`phase-${phase}`}>
              <div className="sticky top-14 z-10 -mx-4 border-b border-line bg-veil px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6">
                <div className="flex items-center gap-x-4 gap-y-1">
                  <h2 id={`phase-${phase}`} className="text-lg font-semibold tracking-tight">
                    {phaseName(phase)}
                  </h2>
                  <span className="num text-sm text-ink-3">
                    Days {list[0].day}–{list[list.length - 1].day}
                  </span>
                  <PhaseStrip phase={phase} className="hidden h-9 min-w-0 flex-1 md:block" />
                  <span className="ml-auto shrink-0 text-sm text-ink-2 md:ml-0">
                    <Held value={`${pp.total ? Math.round((pp.done / pp.total) * 100) : 0}%`} className="font-semibold text-ink" /> lit
                  </span>
                </div>
                <PhaseStrip phase={phase} className="mt-1 h-8 md:hidden" />
              </div>
              <ol className="mt-3 space-y-2">
                {list.map((d) => (
                  <DayRow
                    key={d.day}
                    day={d}
                    open={open.has(d.day) || (!!query && query.length > 2)}
                    onToggle={() => toggleOpen(d.day)}
                    isNext={upNext?.day === d.day}
                  />
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function DayRow({ day, open, onToggle, isNext }: { day: Day; open: boolean; onToggle: () => void; isNext: boolean }) {
  const { dayProgress, isDone, toggleItem, completeDay } = useStore();
  const [busy, setBusy] = useState(false);
  const p = dayProgress(day);
  const full = p.total > 0 && p.done === p.total;
  const dayState: boolean | "indeterminate" = full ? true : p.done > 0 ? "indeterminate" : false;

  const tickAll = async (checked: boolean) => {
    setBusy(true);
    const jobs = [
      ...day.content_videos.filter((v) => isDone("video", v.id) !== checked).map((v) => toggleItem("video", v.id, checked)),
      ...day.content_problems.filter((x) => isDone("problem", x.id) !== checked).map((x) => toggleItem("problem", x.id, checked)),
    ];
    await Promise.all(jobs);
    setBusy(false);
  };

  const markDone = async () => {
    setBusy(true);
    await completeDay(day.day);
    setBusy(false);
  };

  return (
    <li
      id={`day-${day.day}`}
      className={cn(
        "scroll-mt-32 rounded-[var(--radius-card)] border bg-sky-2 transition-colors duration-150",
        isNext ? "border-signal/60" : "border-line"
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Checkbox
          checked={dayState}
          disabled={busy || p.total === 0}
          onCheckedChange={(c) => void tickAll(c === true)}
          aria-label={`Tick every item on day ${day.day}`}
        />
        <button
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`day-${day.day}-items`}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className={cn("num w-12 shrink-0 text-sm font-semibold", full ? "text-star" : "text-ink-3")}>Day {day.day}</span>
          <span className={cn("min-w-0 flex-1 font-medium", !open && "truncate", full && "text-ink-2")}>{day.topic}</span>
          {isNext && (
            <span className="shrink-0 rounded-full border border-signal/50 px-1.5 py-0.5 text-[11px] font-semibold text-signal sm:px-2 sm:text-xs">
              <span className="sm:hidden">Next</span>
              <span className="hidden sm:inline">Up next</span>
            </span>
          )}
          <span className="num shrink-0 text-sm text-ink-3">
            <Held value={`${p.done}/${p.total}`} />
          </span>
          <ChevronDown className={cn("size-4 shrink-0 text-ink-3 transition-transform duration-200", open && "rotate-180")} />
        </button>
      </div>

      {open && (
        <div id={`day-${day.day}-items`} className="border-t border-line px-4 pb-4 pt-3">
          {day.note && <p className="mb-3 max-w-[72ch] text-sm leading-relaxed text-ink-2">{day.note}</p>}

          {day.content_videos.length > 0 && (
            <ItemGroup label="Lectures">
              {day.content_videos.map((v) => (
                <ItemRow
                  key={v.id}
                  checked={isDone("video", v.id)}
                  onChange={(c) => void toggleItem("video", v.id, c)}
                  href={youtubeUrl(v.youtube_id)}
                  icon={<PlayCircle className="size-4" />}
                  title={v.title}
                  hint="YouTube"
                />
              ))}
            </ItemGroup>
          )}
          {day.content_problems.length > 0 && (
            <ItemGroup label="Problems">
              {day.content_problems.map((x) => (
                <ItemRow
                  key={x.id}
                  checked={isDone("problem", x.id)}
                  onChange={(c) => void toggleItem("problem", x.id, c)}
                  href={leetcodeUrl(x.slug)}
                  icon={<Code2 className="size-4" />}
                  title={x.title}
                  hint="LeetCode"
                  badge={
                    <span className={cn("rounded-md border px-1.5 py-0.5 text-[11px] font-semibold", DIFF_CLASS[x.difficulty])}>
                      {DIFFICULTY_LABEL[x.difficulty]}
                    </span>
                  }
                />
              ))}
            </ItemGroup>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant={full ? "secondary" : "primary"} size="sm" onClick={() => void markDone()} disabled={busy}>
              <CheckCheck /> {full ? "Day done" : "Mark day done"}
            </Button>
            {day.gfg_url && (
              <a
                href={day.gfg_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-signal hover:underline"
              >
                <BookOpen className="size-4" /> Theory on GeeksforGeeks <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function ItemGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-2">
      <h3 className="mb-1 text-xs font-semibold text-ink-3">{label}</h3>
      <ul className="divide-y divide-line/60">{children}</ul>
    </div>
  );
}

function ItemRow({
  checked,
  onChange,
  href,
  icon,
  title,
  hint,
  badge,
}: {
  checked: boolean;
  onChange: (c: boolean) => void;
  href: string;
  icon: React.ReactNode;
  title: string;
  hint: string;
  badge?: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 py-2">
      <Checkbox checked={checked} onCheckedChange={(c) => onChange(c === true)} aria-label={`Done: ${title}`} />
      <span className="shrink-0 text-ink-3">{icon}</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("min-w-0 flex-1 truncate text-[15px] hover:text-signal hover:underline", checked ? "text-star/90 decoration-star/40" : "text-ink")}
        title={`Open on ${hint}`}
      >
        {title}
      </a>
      {badge}
      <ExternalLink className="hidden size-3.5 shrink-0 text-ink-3 sm:block" aria-hidden />
    </li>
  );
}
