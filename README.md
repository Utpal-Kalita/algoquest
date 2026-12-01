# AlgoQuest

A gamified DSA learning and placement preparation platform, built on the 60-day
PWP sprint content. Backend: Supabase (Auth, Postgres, RLS). Frontend: built
separately with Claude Code (see `docs/CLAUDE-CODE-PROMPT.md`).

- `docs/PRD.md` — full product requirements (v1.0)
- `docs/API-CONTRACT.md` — the exact schema + RPC contract the frontend builds against
- `supabase/migrations/` — schema: content tables, per-user progress, XP/levels/streaks engine, spaced revision (1/3/7/14/30), Pomodoro log, dashboard RPC
- `supabase/seed.sql` — the 60-day content: 60 days, 161 videos, 186 problems (same data as [pwp-sprint-tracker](https://github.com/Utpal-Kalita/pwp-sprint-tracker), from the original [PWP 2 Months tracker](https://perryvegehan.github.io/PWP_2_Months/) by Pratyush Narain)

## Phase 1 scope (per the PRD)

Auth + cloud sync, dashboard, 60-day roadmap, lecture/problem tracking,
XP + levels + streaks, daily motivation, Pomodoro, revision scheduling.

## Apply the backend

```
supabase link --project-ref <project-ref>
supabase db push
psql $DATABASE_URL -f supabase/seed.sql
```

## Frontend

Next.js (App Router) + TypeScript + Tailwind v4 + shadcn/ui-style components,
`@supabase/supabase-js`, Recharts and Framer Motion. Lives at the repo root
(`src/app`). All reads and writes go through the tables and RPCs in
`docs/API-CONTRACT.md`; XP, level and streak are always shown from RPC return
values, never computed in the browser.

| Route | What it does |
|---|---|
| `/` | Dashboard: one `dashboard` RPC call, level bar, streak, lectures/problems ring, "Up next" day, the sprint sky, daily motivation |
| `/roadmap` | All 60 days by phase, search, per-item and per-day ticks (`toggle_item`), "Mark day done" (`complete_day`) |
| `/revision` | Today's queue (`revision_due`), done per item (`complete_revision`) |
| `/focus` | 25/5 Pomodoro; a finished focus session calls `log_pomodoro` |
| `/stats` | Activity heatmap (`daily_activity`) and XP history (`xp_events`) |
| `/profile` | Edit your display name (`profiles.display_name`, the one direct profile write the contract allows), account details, sign out |
| `/auth` | Email + password sign in / sign up, optional Google |

The timer button in the header opens a floating Pomodoro you can drag anywhere (or move with arrow keys on its handle). It shares one clock with `/focus`, remembers its position, and still logs a finished session while closed.

Behind every screen is a live night sky: faint twinkling stars, an occasional shooting star, and a gold one whenever the server awards XP. It pauses in background tabs and becomes a still star field when the device asks for reduced motion.

Guest mode: without signing in, ticks are stored in `localStorage`. On the
first sign-in they are merged into the account with `toggle_item` (last write
wins against `progress_items.updated_at`), then the local copy is cleared.

### Setup

```
npm install
cp .env.local.example .env.local   # fill in both values
npm run dev                         # http://localhost:3000
```

### Environment variables

| Name | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard -> Project Settings -> API -> Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page -> `anon` public key |

Without them the app still opens, shows a configuration notice and runs as guest only.

### Deploy to Vercel

1. Import the repository in Vercel; the framework preset is detected as Next.js (root directory: repo root).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Project -> Settings -> Environment Variables.
3. Deploy. In Supabase -> Authentication -> URL Configuration, add the Vercel URL to Site URL / Redirect URLs (needed for email confirmation and Google sign-in).

The app ships a web manifest, icons and a small service worker, so it can be installed to a phone's home screen.

Content credit: Pratyush Narain's PWP 2 Months tracker.
