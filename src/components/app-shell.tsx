"use client";

import { BarChart3, Map, RotateCcw, Timer, LayoutDashboard, X, LogIn } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { mmss, useTimer } from "@/lib/timer";
import { FocusWidget } from "./focus-widget";
import { SkyBackdrop } from "./sky-backdrop";
import { cn } from "@/lib/utils";
import { Held } from "./held";

const NAV = [
  { href: "/", label: "Today", icon: LayoutDashboard },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/revision", label: "Revision", icon: RotateCcw },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/stats", label: "Stats", icon: BarChart3 },
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 17 L10 8 L15 13 L20 5" fill="none" stroke="var(--star)" strokeWidth="1.3" strokeOpacity="0.7" />
      <circle cx="4" cy="17" r="2" fill="var(--star)" />
      <circle cx="10" cy="8" r="2.4" fill="var(--star)" />
      <circle cx="15" cy="13" r="1.7" fill="var(--star)" />
      <circle cx="20" cy="5" r="1.7" fill="var(--dim-star)" />
    </svg>
  );
}

function StatusBar() {
  const { syncError, clearSyncError, merging } = useStore();
  if (merging)
    return (
      <div role="status" className="border-b border-line bg-sky-2 px-4 py-2 text-center text-sm text-ink-2">
        Syncing your guest progress to your account…
      </div>
    );
  if (!syncError) return null;
  return (
    <div role="alert" className="flex items-center justify-center gap-3 border-b border-danger/40 bg-[oklch(0.25_0.06_25)] px-4 py-2 text-sm text-ink">
      <span>{syncError}</span>
      <button onClick={clearSyncError} className="rounded p-1 text-ink-2 hover:text-ink" aria-label="Dismiss">
        <X className="size-4" />
      </button>
    </div>
  );
}

function TimerLauncher() {
  const pathname = usePathname();
  const { running, remaining, mode, widgetOpen, setWidgetOpen } = useTimer();
  if (pathname === "/focus") return null;
  return (
    <button
      type="button"
      onClick={() => setWidgetOpen(!widgetOpen)}
      aria-pressed={widgetOpen}
      aria-label={widgetOpen ? "Hide floating timer" : "Show floating timer"}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2 text-sm font-semibold transition-colors duration-150 hover:bg-sky-3",
        running ? (mode === "focus" ? "text-star" : "text-signal") : "text-ink-2 hover:text-ink",
        widgetOpen && "bg-sky-3"
      )}
    >
      <Timer className="size-4" />
      {running && <span className="num">{mmss(remaining)}</span>}
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { stats, isGuest, session, authReady, displayName } = useStore();
  const bare = pathname === "/auth";

  if (bare)
    return (
      <>
        <SkyBackdrop />
        {children}
      </>
    );

  return (
    <div className="flex min-h-dvh flex-col">
      <SkyBackdrop />
      <header className="sticky top-0 z-30 border-b border-line bg-veil backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-ink">
            <BrandMark className="size-6" />
            <span>AlgoQuest</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                    active ? "bg-sky-3 text-ink" : "text-ink-2 hover:text-ink"
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <TimerLauncher />
            {stats && (
              <div className="flex items-center gap-3 whitespace-nowrap rounded-full border border-line bg-sky-2 py-1 pl-1 pr-1 text-sm sm:pl-3">
                <span className="hidden whitespace-nowrap text-ink-2 sm:inline">
                  <Held value={stats.xp} className="font-semibold text-ink" /> XP
                </span>
                <span className="rounded-full bg-star px-2.5 py-0.5 text-xs font-bold text-star-ink">
                  Lv <Held value={stats.level} />
                </span>
              </div>
            )}
            {authReady &&
              (isGuest ? (
                <Link
                  href="/auth"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-line-strong px-3 text-sm font-semibold text-ink hover:bg-sky-3"
                >
                  <LogIn className="size-4" /> Sign in
                </Link>
              ) : (
                <Link
                  href="/profile"
                  aria-current={pathname.startsWith("/profile") ? "page" : undefined}
                  title={displayName ?? session?.user.email ?? undefined}
                  aria-label="Profile"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-line-strong bg-sky-3 text-sm font-bold uppercase text-ink transition-colors duration-150 hover:border-star hover:text-star aria-[current=page]:border-star aria-[current=page]:text-star"
                >
                  {(displayName ?? session?.user.email ?? "?").trim().charAt(0)}
                </Link>
              ))}
          </div>
        </div>
      </header>
      <StatusBar />
      <FocusWidget />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-16 md:pt-8">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-veil pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            const Icon = n.icon;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                    active ? "text-star" : "text-ink-3"
                  )}
                >
                  <Icon className="size-5" />
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
