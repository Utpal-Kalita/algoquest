"use client";

import { Check, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const router = useRouter();
  const { session, authReady, isGuest, displayName, saveDisplayName, stats, signOut } = useStore();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => setName(displayName ?? ""), [displayName]);

  const dirty = name.trim().replace(/\s+/g, " ") !== (displayName ?? "");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    const err = await saveDisplayName(name);
    setBusy(false);
    if (err) setError(err);
    else setSaved(true);
  };

  if (authReady && isGuest) {
    return (
      <div className="max-w-xl">
        <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Profile</h1>
        <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-sky-2 p-6">
          <p className="font-semibold">You're studying as a guest.</p>
          <p className="mt-1 text-sm text-ink-2">Sign in to set your name and keep progress on every device.</p>
          <Button asChild variant="primary" className="mt-4">
            <Link href="/auth">Sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-[1.75rem] font-bold tracking-tight sm:text-3xl">Profile</h1>
      <p className="mt-1 text-ink-2">How AlgoQuest greets you, and your account.</p>

      <form onSubmit={submit} className="mt-8 rounded-[var(--radius-card)] border border-line bg-sky-2 p-5">
        <label htmlFor="display-name" className="block text-sm font-medium text-ink-2">
          Display name
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Input
            id="display-name"
            value={name}
            maxLength={40}
            autoComplete="nickname"
            placeholder={session?.user.email?.split("@")[0] ?? "Your name"}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
              setError(null);
            }}
            aria-invalid={!!error}
            aria-describedby="display-name-help"
          />
          <Button type="submit" variant="primary" className="h-11 shrink-0 sm:w-28" disabled={busy || !dirty}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
        <p id="display-name-help" className="mt-2 min-h-5 text-sm" role={error ? "alert" : "status"}>
          {error ? (
            <span className="text-danger">{error}</span>
          ) : saved ? (
            <span className="inline-flex items-center gap-1.5 text-easy">
              <Check className="size-4" /> Saved. Your dashboard now greets you as {displayName ?? "you"}.
            </span>
          ) : (
            <span className="text-ink-3">Shown in your dashboard greeting. Leave it empty to use your email name.</span>
          )}
        </p>
      </form>

      <dl className="mt-6 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-sky-2 text-sm">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5">
          <dt className="text-ink-2">Email</dt>
          <dd className="truncate text-ink">{session?.user.email ?? "–"}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-3.5">
          <dt className="text-ink-2">Level</dt>
          <dd className="text-ink">
            {stats ? (
              <>
                Level {stats.level} · {stats.xp.toLocaleString("en-IN")} XP
              </>
            ) : (
              "–"
            )}
          </dd>
        </div>
      </dl>

      <Button
        variant="ghost"
        className="mt-6 -ml-4 text-ink-2"
        onClick={async () => {
          await signOut();
          router.replace("/");
        }}
      >
        <LogOut /> Sign out
      </Button>
    </div>
  );
}
