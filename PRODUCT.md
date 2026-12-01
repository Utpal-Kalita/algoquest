# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, `@supabase/supabase-js`, Recharts, Framer Motion. Deployed on Vercel. Mobile-first responsive, PWA-ready. Backend is an existing Supabase project; the contract is `docs/API-CONTRACT.md`.

## Users

Personal-first: the owner, a student preparing for software-engineering placements, following a 60-day DSA sprint. Architecture is multi-user (Supabase Auth + RLS) so others can sign up later, but Phase 1 copy and flows are tuned for one committed learner, not for strangers.

Usage scene: a laptop study session with LeetCode / YouTube / GFG open in other tabs; the phone is for quick check-ins (streak, revision queue, ticking off an item).

## Product Purpose

Make opening the tracker every day feel worthwhile. Answer, immediately: what should I do today, how far have I come, why keep going. Success is consistent daily study across the 60-day sprint.

## Positioning

A mission-control dashboard for one DSA sprint, not a spreadsheet of checkboxes: server-authoritative XP, levels and streaks, auto-scheduled spaced revision (1/3/7/14/30 days), and a single "up next" answer.

## Operating Context

- Content: 60 days, 161 videos, 186 problems seeded in Supabase (`content_days`, `content_videos`, `content_problems`), grouped by phase.
- External platforms: videos open on YouTube, problems on LeetCode, theory on GeeksforGeeks. AlgoQuest never hosts or runs code.
- Rituals: daily study session, Pomodoro 25/5, daily revision queue.

## Capabilities and Constraints

Phase 1: auth (email + password, Google optional) with guest mode in localStorage merged on first sign-in; dashboard; roadmap; lecture/problem tracking; XP/levels/streaks; daily motivation; Pomodoro; revision; stats (heatmap, XP history).

Constraints: XP/level/streak are computed only by RPCs and displayed from their return values; no client-side computation. Never write `user_stats`, `xp_events`, `daily_activity` or `content_*`.

Out of Phase 1: Beyond the Code, boss battles, mystery rewards, analytics, achievements, quotes sharing/favourites.

## Brand Commitments

Name: AlgoQuest. Should feel like a modern developer tool, not a children's game. PRD direction: dark navy/charcoal base, blue or violet accent, clean type, subtle borders, minimal animation. Avoid cartoon characters, heavy gradients/glow, many colours, clutter. Motivation copy is never guilt-based.

## Evidence on Hand

Seeded roadmap content only. No testimonials, users, or metrics exist; do not fabricate them.

## Product Principles

1. One obvious next action at all times.
2. The server is the source of truth for progress and rewards.
3. Reward consistency over volume; never shame a missed day.
4. Stay out of the way of the real work happening on LeetCode/YouTube.

## Accessibility & Inclusion

Keyboard-operable tick boxes and timer, visible focus, WCAG AA contrast, respects reduced motion.
