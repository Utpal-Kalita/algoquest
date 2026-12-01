"use client";

import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { clearGuest, readGuest, writeGuest, type GuestProgress } from "./guest";
import { supabase } from "./supabase";
import {
  itemKey,
  type DashboardData,
  type Day,
  type ItemType,
  type Stats,
} from "./types";

type Status = "loading" | "ready" | "error";

interface StoreValue {
  session: Session | null;
  authReady: boolean;
  isGuest: boolean;
  days: Day[];
  contentStatus: Status;
  contentError: string | null;
  progress: Record<string, boolean>;
  stats: Stats | null;
  /** Increments whenever an RPC returns fresh stats; drives the highlight. */
  statsPulse: number;
  dashboard: DashboardData | null;
  dashboardStatus: Status;
  lastAward: number | null;
  syncError: string | null;
  merging: boolean;
  isDone: (type: ItemType, id: number) => boolean;
  dayProgress: (day: Day) => { done: number; total: number };
  upNext: Day | null;
  toggleItem: (type: ItemType, id: number, done: boolean) => Promise<void>;
  completeDay: (day: number) => Promise<void>;
  applyStats: (s: Partial<Stats> | null) => void;
  refreshDashboard: () => Promise<void>;
  reloadContent: () => Promise<void>;
  clearSyncError: () => void;
  signOut: () => Promise<void>;
  /** profiles.display_name; null until loaded or when unset. */
  displayName: string | null;
  saveDisplayName: (name: string) => Promise<string | null>;
}

const StoreContext = createContext<StoreValue | null>(null);

function errorText(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return "Something went wrong.";
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [days, setDays] = useState<Day[]>([]);
  const [contentStatus, setContentStatus] = useState<Status>("loading");
  const [contentError, setContentError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsPulse, setStatsPulse] = useState(0);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashboardStatus, setDashboardStatus] = useState<Status>("loading");
  const [lastAward, setLastAward] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [merging, setMerging] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const guestRef = useRef<GuestProgress>({});
  const userId = session?.user.id ?? null;

  // ---------- content (public, read-only) ----------
  const reloadContent = useCallback(async () => {
    if (!supabase) {
      setContentStatus("error");
      setContentError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }
    setContentStatus("loading");
    const { data, error } = await supabase
      .from("content_days")
      .select(
        "day, phase, topic, gfg_url, note, content_videos(id, title, youtube_id), content_problems(id, title, slug, difficulty)"
      )
      .order("day")
      .order("id", { referencedTable: "content_videos" })
      .order("id", { referencedTable: "content_problems" });
    if (error) {
      setContentStatus("error");
      setContentError(error.message);
      return;
    }
    setDays((data ?? []) as Day[]);
    setContentStatus("ready");
    setContentError(null);
  }, []);

  useEffect(() => {
    void reloadContent();
  }, [reloadContent]);

  // ---------- auth ----------
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // ---------- guest progress ----------
  useEffect(() => {
    if (!authReady || userId) return;
    const g = readGuest();
    guestRef.current = g;
    const map: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(g)) map[k] = v.done;
    setProgress(map);
    setStats(null);
    setDashboard(null);
    setDashboardStatus("ready");
  }, [authReady, userId]);

  const applyStats = useCallback((s: Partial<Stats> | null) => {
    if (!s) return;
    setStats((prev) => ({ ...(prev ?? { xp: 0, level: 1, streak_current: 0 }), ...s }));
    setStatsPulse((n) => n + 1);
  }, []);

  const refreshDashboard = useCallback(async () => {
    if (!supabase || !userId) return;
    setDashboardStatus("loading");
    const { data, error } = await supabase.rpc("dashboard");
    if (error) {
      setDashboardStatus("error");
      setSyncError(error.message);
      return;
    }
    const d = data as DashboardData;
    setDashboard(d);
    if (d.stats) setStats(d.stats);
    setDashboardStatus("ready");
  }, [userId]);

  // ---------- signed-in load + guest merge ----------
  useEffect(() => {
    if (!supabase || !userId) return;
    const client = supabase;
    let cancelled = false;

    (async () => {
      setDashboardStatus("loading");
      const { data: rows, error } = await client
        .from("progress_items")
        .select("item_type, item_id, done, updated_at");
      if (cancelled) return;
      if (error) {
        setSyncError(error.message);
        return;
      }
      const server: Record<string, { done: boolean; at: string }> = {};
      for (const r of rows ?? []) {
        server[itemKey(r.item_type as ItemType, Number(r.item_id))] = {
          done: r.done,
          at: r.updated_at,
        };
      }

      // Merge guest ticks: last write wins, applied through toggle_item.
      const guest = readGuest();
      const pending = Object.entries(guest).filter(([k, g]) => {
        const s = server[k];
        if (!s) return g.done; // never on server: only an actual tick needs sending
        return s.done !== g.done && new Date(g.at) > new Date(s.at);
      });
      if (pending.length) {
        setMerging(true);
        let failed = 0;
        for (const [k, g] of pending) {
          const [type, id] = k.split(":");
          const { data, error: e } = await client.rpc("toggle_item", {
            p_item_type: type,
            p_item_id: Number(id),
            p_done: g.done,
          });
          if (e) failed++;
          else {
            server[k] = { done: g.done, at: new Date().toISOString() };
            applyStats(data as Stats);
          }
        }
        if (cancelled) return;
        setMerging(false);
        if (failed) setSyncError(`${failed} guest tick(s) could not be synced. They are kept on this device.`);
        else clearGuest();
      }

      const map: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(server)) map[k] = v.done;
      setProgress(map);
      await refreshDashboard();
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, applyStats, refreshDashboard]);

  // ---------- profile ----------
  useEffect(() => {
    if (!supabase || !userId) {
      setDisplayName(null);
      return;
    }
    let cancelled = false;
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setDisplayName((data?.display_name as string | null) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Returns an error message, or null on success. */
  const saveDisplayName = useCallback(
    async (name: string) => {
      if (!supabase || !userId) return "Sign in to set your name.";
      const clean = name.trim().replace(/\s+/g, " ");
      if (clean.length > 40) return "Keep it to 40 characters or fewer.";
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: clean || null })
        .eq("id", userId);
      if (error) return error.message;
      setDisplayName(clean || null);
      return null;
    },
    [userId]
  );

  // ---------- actions ----------
  const toggleItem = useCallback(
    async (type: ItemType, id: number, done: boolean) => {
      const k = itemKey(type, id);
      const prev = progress[k] ?? false;
      setProgress((p) => ({ ...p, [k]: done }));

      if (!supabase || !userId) {
        const g = { ...guestRef.current, [k]: { done, at: new Date().toISOString() } };
        guestRef.current = g;
        writeGuest(g);
        return;
      }
      const { data, error } = await supabase.rpc("toggle_item", {
        p_item_type: type,
        p_item_id: id,
        p_done: done,
      });
      if (error) {
        setProgress((p) => ({ ...p, [k]: prev }));
        setSyncError(`Couldn't save that tick: ${errorText(error)}`);
        return;
      }
      const s = data as Stats & { awarded?: number };
      applyStats(s);
      if (s.awarded) setLastAward(s.awarded);
    },
    [progress, userId, applyStats]
  );

  const completeDay = useCallback(
    async (dayNum: number) => {
      const day = days.find((d) => d.day === dayNum);
      if (!day) return;
      const keys = [
        ...day.content_videos.map((v) => itemKey("video", v.id)),
        ...day.content_problems.map((p) => itemKey("problem", p.id)),
      ];
      const before = { ...progress };
      setProgress((p) => {
        const n = { ...p };
        for (const k of keys) n[k] = true;
        return n;
      });

      if (!supabase || !userId) {
        const now = new Date().toISOString();
        const g = { ...guestRef.current };
        for (const k of keys) g[k] = { done: true, at: now };
        guestRef.current = g;
        writeGuest(g);
        return;
      }
      const { data, error } = await supabase.rpc("complete_day", { p_day: dayNum });
      if (error) {
        setProgress(before);
        setSyncError(`Couldn't mark day ${dayNum} done: ${errorText(error)}`);
        return;
      }
      applyStats(data as Stats);
    },
    [days, progress, userId, applyStats]
  );

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
  }, []);

  // ---------- derived ----------
  const isDone = useCallback(
    (type: ItemType, id: number) => progress[itemKey(type, id)] ?? false,
    [progress]
  );

  const dayProgress = useCallback(
    (d: Day) => {
      const total = d.content_videos.length + d.content_problems.length;
      let done = 0;
      for (const v of d.content_videos) if (progress[itemKey("video", v.id)]) done++;
      for (const p of d.content_problems) if (progress[itemKey("problem", p.id)]) done++;
      return { done, total };
    },
    [progress]
  );

  const upNext = useMemo(() => {
    for (const d of days) {
      const { done, total } = dayProgress(d);
      if (done < total) return d;
    }
    return null;
  }, [days, dayProgress]);

  const value: StoreValue = {
    session,
    authReady,
    isGuest: !userId,
    days,
    contentStatus,
    contentError,
    progress,
    stats,
    statsPulse,
    dashboard,
    dashboardStatus,
    lastAward,
    syncError,
    merging,
    isDone,
    dayProgress,
    upNext,
    toggleItem,
    completeDay,
    applyStats,
    refreshDashboard,
    reloadContent,
    clearSyncError: () => setSyncError(null),
    signOut,
    displayName,
    saveDisplayName,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const v = useContext(StoreContext);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
