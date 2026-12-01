---
name: AlgoQuest
description: A 60-day DSA sprint you fill in like a night sky.
colors:
  sky: "oklch(0.21 0.06 264)"
  sky-2: "oklch(0.25 0.055 251)"
  sky-3: "oklch(0.295 0.055 250)"
  line: "oklch(0.355 0.05 252)"
  line-strong: "oklch(0.45 0.055 252)"
  ink: "oklch(0.955 0.008 250)"
  ink-2: "oklch(0.8 0.022 255)"
  ink-3: "oklch(0.72 0.03 255)"
  star: "oklch(0.86 0.125 84)"
  star-ink: "oklch(0.24 0.05 70)"
  star-soft: "oklch(0.86 0.125 84 / 0.14)"
  dim-star: "oklch(0.58 0.045 258)"
  signal: "oklch(0.76 0.115 238)"
  easy: "oklch(0.8 0.11 172)"
  medium: "oklch(0.84 0.12 84)"
  hard: "oklch(0.74 0.14 20)"
  danger: "oklch(0.72 0.16 25)"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.025em"
  figure:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "tnum"
  body-sm:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "tnum"
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    fontFeature: "tnum"
rounded:
  hairline: "3px"
  tick: "6px"
  pill-tab: "8px"
  control: "10px"
  segment: "12px"
  card: "14px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.star}"
    textColor: "{colors.star-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "oklch(0.9 0.12 84)"
  button-primary-lg:
    backgroundColor: "{colors.star}"
    textColor: "{colors.star-ink}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.sky-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "oklch(0.28 0.05 263)"
  button-ghost:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.sky-3}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  checkbox:
    backgroundColor: "{colors.sky}"
    rounded: "{rounded.tick}"
    size: "20px"
  checkbox-checked:
    backgroundColor: "{colors.star}"
    textColor: "{colors.star-ink}"
  card:
    backgroundColor: "{colors.sky-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  nav-tab:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill-tab}"
    padding: "6px 12px"
  nav-tab-active:
    backgroundColor: "{colors.sky-3}"
    textColor: "{colors.ink}"
  level-chip:
    backgroundColor: "{colors.star}"
    textColor: "{colors.star-ink}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  progress-track:
    backgroundColor: "{colors.sky-3}"
    rounded: "{rounded.full}"
    height: "8px"
  progress-fill:
    backgroundColor: "{colors.star}"
    rounded: "{rounded.full}"
---

# Design System: AlgoQuest

## Overview

**Creative North Star: "The Star Atlas"**

AlgoQuest is a night-sky chart of one 60-day sprint. The ground is deep ink-blue sky (navy, never black), panels sit one step cooler and lighter, and the only warm thing on the page is starlight: gold marks what has been earned, finished, or just changed. A cool signal blue carries links, focus and "next". Structure comes from hairline chart-grid borders, the way an atlas draws coordinates, not from shadows or heavy fills.

The system is dark by scene, not by fashion: evening study on a laptop beside a LeetCode tab, a quick phone check-in. Density is calm and tool-like. One sans (Figtree) does every job, and every number is set in tabular figures so XP, streaks and counts sit still when the server changes them. Motion is minimal and functional: a changed number holds a brief starlight wash, the next star pulses a signal ring, progress eases out.

The signature is the constellation: each day is a star, each phase a constellation, finished days brighten and join with gold lines. It appears full-size on the dashboard sky and as a slim strip in each roadmap phase header. The category default it refuses is the grey checklist with a violet accent and a row of stat cards.

**Key Characteristics:**
- Navy sky ground in three tonal layers; hairline borders instead of shadows.
- Gold (star) is reserved for earned, complete, XP and the one primary action.
- Signal blue for links, focus rings and the "up next" marker.
- Figtree throughout; tabular figures on every number.
- Constellation sky as the recurring signature component.
- Server-changed values hold a 1.6s starlight wash.

## Colors

A single-hue navy field with one warm accent (starlight) and one cool accent (signal), plus three muted difficulty hues. All tokens are authored in OKLCH in `src/app/globals.css` and exposed to Tailwind via `@theme inline`.

### Primary
- **Starlight Gold** (star): earned and complete states, XP figures, lit stars and constellation lines, checked tick boxes, progress fills, the level chip, and the primary button. Also the caret colour.
- **Star Ink** (star-ink): text and glyphs set on gold (primary button label, level chip, checkmark).
- **Starlight Wash** (star-soft): the 14% gold veil behind a number the server just changed (`.held`).

### Secondary
- **Signal Blue** (signal): links ("Open queue", "Sign in to start earning", theory links), the global focus outline, the "Up next" ring and border, the inner (problems) arc of the dual ring and the break mode of the focus timer.

### Tertiary
- **Easy Teal** (easy), **Medium Amber** (medium), **Hard Rose** (hard): difficulty only, always as text plus a 35%-alpha outline on a small tag, never as fills.
- **Danger Coral** (danger): invalid input borders and the sync-error banner edge.

### Neutral
- **Night Sky** (sky): page ground, header veil base, input field fill.
- **Panel Sky** (sky-2): cards, day rows, stat strip, the XP chip shell.
- **Raised Sky** (sky-3): secondary buttons, active nav tab, progress and ring tracks, empty heatmap cells, hover fills.
- **Graticule** (line): hairline card borders, dividers, chart grid, the atlas coordinate lines in the sky.
- **Strong Graticule** (line-strong): control borders (inputs, secondary buttons, tick boxes), scrollbars, timer ticks.
- **Starlight White** (ink): primary text.
- **Haze** (ink-2): secondary text, inactive nav.
- **Far Haze** (ink-3): meta text, captions, icons, placeholder.
- **Unlit Star** (dim-star): stars for days not yet started.

### Named Rules
**The Earned Gold Rule.** Gold means earned, complete, or "this just changed in your favour", plus the single primary action per view. Never use gold for decoration, section labels, or neutral emphasis.

**The Navy-Not-Black Rule.** The darkest surface is sky (`oklch(0.21 0.06 264)`). Nothing in the UI goes to neutral black or grey; every neutral carries the 250–264 blue hue.

**The Two Temperatures Rule.** Warm is reward (star), cool is navigation (signal). A link is never gold; an earned state is never blue.

## Typography

**Display Font:** Figtree (self-hosted variable woff2, 300–900, with ui-sans-serif, system-ui fallback)
**Body Font:** Figtree
**Label/Mono Font:** none; labels are Figtree at small sizes.

**Character:** One friendly geometric sans in tight, bold headings and plain-weight body: a modern developer tool, not a game. Weight and tracking carry hierarchy; there is no second family.

### Hierarchy
- **Display** (700, 3.75rem → 4.5rem at sm, tracking -0.025em, tabular): the focus timer readout only.
- **Headline** (700, 1.75rem → 1.875rem at sm, leading 1.25, tracking -0.025em): one page title per screen ("Good evening, …", "Roadmap", "Stats").
- **Title** (600, 1.25rem, leading 1.375, tracking -0.025em): card titles such as the up-next day topic; phase headers step down to 1.125rem.
- **Figure** (700, 1.5rem, tracking -0.025em, tabular): stat values (XP, streak, revisions due) with a 0.875rem 500-weight unit in far haze beside them.
- **Body** (400, 15px, leading 1.625): motivation note, item titles in day rows, inputs. Cap prose at 52–72ch.
- **Body small** (400–600, 0.875rem): most UI text, meta lines, buttons.
- **Label** (500, 0.75rem; 11px on mobile tab bar and tags): captions, axis-adjacent meta, sky phase labels. Sentence case, never uppercase.

### Named Rules
**The Still Numbers Rule.** `font-variant-numeric: tabular-nums` is set on `body`; every number inherits it, and any value that can change wraps in `<Held>` so it lights when the server returns.

**The One Family Rule.** Figtree for everything. Hierarchy comes from size, weight (400/500/600/700) and -0.025em tracking on headings.

## Layout

Mobile-first, single centered column capped at 72rem (`max-w-6xl`) with 16px side gutters (24px from 640px). A sticky 56px header carries brand, nav and the XP/level chip; below 768px the nav moves to a fixed bottom tab bar (five icon+label tabs, safe-area padded) and main content gains bottom padding to clear it.

The dashboard splits at 1024px into a 5:7 grid: greeting and up-next card on the left, the sprint sky on the right; below it a single bordered stat strip divides into 2 columns at 640px and 4 columns (1.3 : 1 : 1.4 : 1) at 1024px, cells separated by hairlines rather than gaps. Roadmap is a vertical list of day rows grouped under sticky, blurred phase headers.

Spacing rhythm: 4/8/12px inside components, 20px card padding, 24px between stacked sections on mobile and 32px from 768px, 40px between roadmap phases.

## Elevation & Depth

Flat. There are no box-shadows in the system. Depth is tonal layering (sky → sky-2 → sky-3) plus hairline borders, and translucency for chrome: the sticky header, mobile tab bar and roadmap phase headers use a 93% sky veil with `backdrop-blur-md`. The one atmospheric device is a soft radial sky wash (a slightly lighter navy, `oklch(0.28 0.07 262)`, fading to sky) on surfaces that show the sky itself: the dashboard sky panel and the auth side panel.

### Named Rules
**The Graticule Rule.** Separation is a 1px line in `line` or `line-strong`, like the coordinate grid of a star chart. Reach for a border or a tonal step before anything else; never a drop shadow.

**The Sky-Only Wash Rule.** The radial wash belongs to surfaces that depict the sky. Cards, rows and controls stay flat sky-2.

## Shapes

Gently rounded rectangles in a small, consistent ladder: 14px for cards and day rows, 10px for buttons and inputs, 8px for nav tabs inside 12px segmented controls, 6px for tick boxes, difficulty tags and the focus outline, 3px for heatmap cells, full pills for the XP chip, level badge, "Up next" tag and progress bars. Circles are reserved for stars, rings and legend dots. Borders are always 1px.

## Components

### Buttons
Quiet, solid, slightly pressable.
- **Shape:** gently rounded (10px); heights 32 / 40 / 48px for sm / md / lg; 14px semibold label (16px at lg); 16px icons.
- **Primary:** starlight gold fill with star-ink text. One per view: Continue day N, Start timer, Sign in.
- **Hover / Focus:** primary brightens to `oklch(0.9 0.12 84)`; secondary lifts border to ink-3. All buttons nudge down 1px on press; 150ms colour transitions; focus is the global 2px signal outline at 2px offset.
- **Secondary (default):** raised sky fill with a strong-graticule border and ink text.
- **Ghost:** haze text, raised-sky fill on hover. **Link:** signal text, underline on hover.
- **Disabled:** primary falls back to raised sky with far-haze text; others drop to 60% opacity.

### Chips
- **XP chip (header):** panel-sky pill with a graticule border holding "N XP" and a gold "Lv N" badge with star-ink text.
- **Up-next tag:** outlined pill, signal text and 50% signal border.
- **Difficulty tag:** 6px-rounded outline, 11px semibold, difficulty colour text on a 35% border of the same hue.

### Cards / Containers
- **Corner Style:** 14px (`--radius-card`).
- **Background:** panel sky (sky-2); the sky panel uses the radial wash.
- **Shadow Strategy:** none; see Elevation & Depth.
- **Border:** 1px graticule; the up-next day row swaps to a 60% signal border.
- **Internal Padding:** 20px (24px on empty states; 12px on the sky panel at mobile).

### Inputs / Fields
- **Style:** 44px tall, night-sky fill, 1px strong-graticule border, 10px radius, 15px text, far-haze placeholder.
- **Focus:** border turns signal with a 2px 40% signal ring.
- **Error / Disabled:** `aria-invalid` turns the border danger coral; disabled at 50% opacity.
- **Tick box:** 20px, 6px radius, strong-graticule border on night sky; checked fills gold with a star-ink check; indeterminate shows a gold dash on a 70% gold border.

### Navigation
Desktop: brand mark + wordmark, then text tabs (14px medium, haze; active tab gets a raised-sky 8px pill and ink text). Mobile: fixed bottom bar, 20px icon over an 11px label, active tab in gold, inactive in far haze. Both bars sit on the blurred sky veil above a hairline border.

### Progress
8px full-round raised-sky track, gold fill easing over 500ms. The dual ring pairs a gold outer arc (lectures) with a signal inner arc (problems) on raised-sky tracks, 7-unit strokes with round caps.

### Constellation Sky (signature)
The 60 days as stars on a 640-wide SVG: four phase constellations laid out left to right, faint graticule hairlines (line at 55%) and dotted phase dividers, a sparse field of tiny far-haze background stars at 22%. Unstarted days are unlit stars (dim-star); partial days are gold at 35–80% opacity by fraction; complete days are solid gold with a 16% halo. Edges between two complete days are solid gold at 75%; others are dashed far haze at 28%. The next day carries a signal stroke and a pulsing signal ring (2.4s, infinite, off under reduced motion). Each star links to its roadmap day. `PhaseStrip` is the same grammar in a 520×44 strip for roadmap phase headers.

### Held Number
Any value the server can change renders through `<Held>`. On change it plays `.held`: a star-soft background with gold text held for 70% of 1.6s, then released on the expo ease-out. Disabled under reduced motion.

## Do's and Don'ts

### Do:
- **Do** keep every surface on the navy ladder: sky for ground, sky-2 for panels, sky-3 for raised controls and tracks.
- **Do** use star gold only for earned, complete, XP, and the single primary action on a view.
- **Do** use signal blue for links, focus and "up next".
- **Do** separate with 1px graticule borders and tonal steps; keep cards at 14px radius and controls at 10px.
- **Do** set every number in tabular figures and wrap server-changed values in `<Held>`.
- **Do** show difficulty as outlined tags (text + 35% border), never as fills.
- **Do** honour `prefers-reduced-motion`: `.held` and `.next-ring` stop.

### Don't:
- **Don't** use neutral black or grey surfaces; the darkest value is sky.
- **Don't** add box-shadows or glows to cards, buttons or rows; depth is tonal.
- **Don't** spread the radial sky wash to ordinary cards; it belongs to sky surfaces only.
- **Don't** introduce a violet accent or a second typeface.
- **Don't** colour links gold or earned states blue.
- **Don't** uppercase labels or add small caps kickers above headings; labels are sentence case.
