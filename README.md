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

Content credit: Pratyush Narain's PWP 2 Months tracker.
