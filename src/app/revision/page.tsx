"use client";

import { Check, ExternalLink, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { DIFFICULTY_LABEL, leetcodeUrl, type Difficulty, type RevisionDue, type Stats } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTERVALS = ["1-day", "3-day", "7-day", "14-day", "30-day"];
const DIFF_CLASS: Record<Difficulty, string> = { E: "text-easy", M: "text-medium", H: "text-hard" };

function overdueText(due: string) {
  const today = new Date().toISOString().slice(0, 10);
  const days = Math.round((Date.parse(today) - Date.parse(due)) / 86_400_000);
  if (days <= 0) return "Due today";
  return days === 1 ? "1 day overdue" : `${days} days overdue`;
}

export default function RevisionPage() {
  const { isGuest, authReady, applyStats, session } = useStore();
  const [items, setItems] = useState<RevisionDue[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [doneCount, setDoneCount] = useState(0);

  const load = useCallback(async () => {
    if (!supabase) return;
    setStatus("loading");
    const { data, error: e } = await supabase.rpc("revision_due");
    if (e) {
      setError(e.message);
      setStatus("error");
      return;
    }
    setItems((data ?? []) as RevisionDue[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    if (session) void load();
  }, [session, load]);

  const complete = async (r: RevisionDue) => {
    if (!supabase) return;
    setBusy(r.revision_id);
    const { data, error: e } = await supabase.rpc("complete_revision", { p_revision_id: r.revision_id });
    setBusy(null);
    if (e) {
      setError(`Couldn't mark “${r.title}” revised: ${e.message}`);
      return;
    }
    applyStats(data as Stats);
    setItems((list) => list.filter((x) => x.revision_id !== r.revision_id));
    setDoneCount((n) => n + 1);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Revision</h1>
      <p className="mt-1 max-w-[60ch] text-ink-2">
        Solving a problem schedules it again after 1, 3, 7, 14 and 30 days. Re-solve each one from memory, then mark it done.
      </p>

      {authReady && isGuest ? (
        <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-sky-2 p-6">
          <p className="font-semibold">Revision is scheduled on your account.</p>
          <p className="mt-1 text-sm text-ink-2">Sign in and your solved problems start coming back on the 1/3/7/14/30-day schedule.</p>
          <Button asChild variant="primary" className="mt-4">
            <Link href="/auth">Sign in</Link>
          </Button>
        </div>
      ) : status === "loading" ? (
        <div className="mt-8 space-y-2" aria-busy>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[72px] animate-pulse rounded-[var(--radius-card)] bg-sky-2" />
          ))}
        </div>
      ) : status === "error" ? (
        <div className="mt-8">
          <p className="text-ink-2">{error}</p>
          <Button className="mt-3" onClick={() => void load()}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line-strong px-6 py-12 text-center">
          <RotateCcw className="size-6 text-ink-3" />
          <p className="mt-3 font-semibold">{doneCount ? `Queue cleared. ${doneCount} revised today.` : "Nothing due today."}</p>
          <p className="mt-1 max-w-[46ch] text-sm text-ink-2">
            {doneCount
              ? "Each one will come back at its next interval."
              : "Problems you solve show up here the next day. Head to the roadmap and solve one."}
          </p>
          {!doneCount && (
            <Button asChild className="mt-4">
              <Link href="/roadmap">Open roadmap</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="num mt-6 text-sm text-ink-3">{items.length} due</p>
          {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
          <ul className="mt-2 space-y-2">
            {items.map((r) => (
              <li key={r.revision_id} className="flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-sky-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <a
                    href={leetcodeUrl(r.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1.5 font-medium hover:text-signal hover:underline"
                  >
                    <span className="truncate">{r.title}</span>
                    <ExternalLink className="size-3.5 shrink-0 text-ink-3" />
                  </a>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-ink-3">
                    <span className={cn("font-semibold", DIFF_CLASS[r.difficulty])}>{DIFFICULTY_LABEL[r.difficulty]}</span>
                    <span>{INTERVALS[r.interval_index]} revision</span>
                    <span className={r.due_date < new Date().toISOString().slice(0, 10) ? "text-hard" : ""}>{overdueText(r.due_date)}</span>
                  </p>
                </div>
                <Button size="sm" onClick={() => void complete(r)} disabled={busy === r.revision_id}>
                  <Check /> {busy === r.revision_id ? "Saving" : "Done"}
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
