"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandMark } from "@/components/app-shell";
import { Sky } from "@/components/sky";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readGuest } from "@/lib/guest";
import { useStore } from "@/lib/store";
import { isConfigured, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

export default function AuthPage() {
  const router = useRouter();
  const { session } = useStore();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [guestTicks, setGuestTicks] = useState(0);

  useEffect(() => {
    setGuestTicks(Object.values(readGuest()).filter((g) => g.done).length);
  }, []);

  useEffect(() => {
    if (session) router.replace("/");
  }, [session, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setInfo(null);
    if (password.length < 6) {
      setError("Use a password of at least 6 characters.");
      return;
    }
    setBusy(true);
    if (mode === "signin") {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message === "Invalid login credentials" ? "That email and password don't match an account." : err.message);
    } else {
      const { data, error: err } = await supabase.auth.signUp({ email, password });
      if (err) setError(err.message);
      else if (!data.session) setInfo("Check your inbox to confirm your email, then sign in here.");
    }
    setBusy(false);
  };

  const google = async () => {
    if (!supabase) return;
    setError(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (err) setError("Google sign-in isn't enabled for this project yet. Use email and password.");
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-[radial-gradient(110%_80%_at_30%_10%,oklch(0.23_0.055_266),var(--sky)_75%)] p-10 lg:flex">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <BrandMark className="size-6" /> AlgoQuest
        </Link>
        <Sky />
        <p className="max-w-[40ch] text-lg leading-relaxed text-ink-2">
          Sixty days of DSA, drawn as a sky. Every lecture and problem you finish lights a star.
        </p>
      </div>

      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-10 flex items-center gap-2 font-bold lg:hidden">
            <BrandMark className="size-6" /> AlgoQuest
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{mode === "signin" ? "Sign in" : "Create your account"}</h1>
          <p className="mt-1.5 text-sm text-ink-2">
            {guestTicks > 0
              ? `Your ${guestTicks} guest ${guestTicks === 1 ? "tick" : "ticks"} will be saved to your account.`
              : "Sync your progress across laptop and phone, and start earning XP."}
          </p>

          {!isConfigured && (
            <p className="mt-6 rounded-lg border border-medium/40 bg-[oklch(0.25_0.05_84)] p-3 text-sm text-ink">
              Supabase isn't configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>.
            </p>
          )}

          <div role="tablist" className="mt-6 grid grid-cols-2 rounded-xl border border-line bg-sky-2 p-1">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setError(null); setInfo(null); }}
                className={cn("rounded-lg py-1.5 text-sm font-semibold transition-colors duration-150", mode === m ? "bg-sky-3 text-ink" : "text-ink-3 hover:text-ink")}
              >
                {m === "signin" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-2">Email</span>
              <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-2">Password</span>
              <Input
                type="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!error}
              />
            </label>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {info && <p role="status" className="text-sm text-easy">{info}</p>}
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy || !isConfigured || !email}>
              {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-3">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <Button variant="secondary" className="w-full" onClick={() => void google()} disabled={!isConfigured}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z" />
            </svg>
            Continue with Google
          </Button>

          <p className="mt-8 text-center text-sm text-ink-3">
            <Link href="/" className="font-semibold text-signal hover:underline">Continue as guest</Link>
            {" "}· progress stays on this device
          </p>
        </div>
      </div>
    </div>
  );
}
