# Phase 2 Plan: Daily Check-in Form

## Context

Phase 1 (foundation) is complete — scaffold, schema, layout, warm theme, design polish. Phase 2 builds the daily check-in form at `/log`, which is the primary daily-use screen. The user wants it to feel like "check what you did today" — fast, satisfying, not a survey.

**Database is not provisioned yet.** If DATABASE_URL is missing, show a clear error page: "Database not configured. See .env.local.example." No graceful degradation — just provision the DB first.

**Stitch design adopted (2026-04-11):** The Phase 1 theme tokens are being **replaced** with the Stitch "Habit Tracker" design system ("The Tactile Journal", project `6269064992479222278`). Phase 2 builds against the new tokens. Reference screens: `Today's Habits`, `Log Activity` (Phase 2 surfaces) plus `Weekly Reflections`, `Habit Story` (later phases).

**Token replacement scope:**
- Fonts: Lora/Outfit → Plus Jakarta Sans (headings) + Newsreader (body/long-form)
- Primary: terracotta hue 40 → `#9a3f22` → `#fe8b69` sunset gradient
- Secondary/accent: sage hue 145 → leafy green `#006b1b`
- Surface: warm cream `#fcf6ed` with `surface-container` tiers (lowest `#ffffff`, low `#f6f0e6`, container `#ede7dd`, high `#e8e2d7`, highest `#e2dcd1`)
- Radius: 0.875rem → `ROUND_FULL` (pill buttons), `1.5rem`–`2rem` for cards
- Borders: prefer tonal surface shifts over `ring-*`/`border-*` ("no-line rule")
- Add `tertiary` `#7e4e57` and full named-color set from the Stitch design system

The existing per-domain card tints (`--card-checkin/workout/reading`) should be re-derived from the new palette.

## Architecture Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Form state | Plain `useState` | 16 flat fields, no validation needed — React Hook Form is overhead |
| Save strategy | **Explicit save button** | One save, one server action, one success animation. Makes failures visible, avoids race conditions, simpler to build |
| Mutations | Server Actions | Next.js App Router idiomatic, colocated with data layer |
| Data fetching | Server Component pre-fill | No loading spinner, instant pre-fill on page load |
| Component split | 1 parent form + 4 shared primitives, **config-driven categories** | Categories rendered from CATEGORIES config array, no separate category files |
| DB not ready | **Error page** | If DATABASE_URL missing, show setup instructions. Not worth threading conditional logic everywhere |

## New Files (in build order)

### Step 1: Types and config
- `src/lib/checkin-types.ts` — `CheckinFormData` interface, `CATEGORIES` config array, `HABIT_SLUGS` constant
  - Each category entry: `{ id, label, icon, fields: [{ key, label, type, table, unit?, min?, max?, step?, conditionalOn? }] }`
  - Meditation minutes has `conditionalOn: "meditation"` — only shown when meditation toggle is true
  - Categories rendered dynamically from this config — no per-category component files

### Step 2: Shared form primitives (4 files)
- `src/components/checkin/category-section.tsx` — Collapsible card with Framer Motion height animation, chevron rotation, completion indicator
- `src/components/checkin/habit-toggle.tsx` — Full-row tappable toggle (44px+), spring pop animation on check
- `src/components/checkin/scale-rating.tsx` — Row of 5 tappable circles for 1–5 ratings
- `src/components/checkin/numeric-input.tsx` — Label + number input with optional unit suffix, font-mono for numbers

### Step 3: Main form + server logic (3 files)
- `src/app/log/checkin-form.tsx` — Client component: owns form state, renders categories from config, save button + success animation
- `src/app/log/actions.ts` — Server Action: `upsertCheckin(date, data)` → upserts `dailyLogs` + batch upserts `dailyHabits` in a transaction
- `src/lib/db/queries.ts` — `getTodayCheckin(date)` → queries both tables, returns `CheckinFormData | null`

### Step 4: Wire up pages (2 files)
- `src/components/dashboard/checkin-card.tsx` — Shows today's check-in progress (0/16, X/16, complete)
- Update `src/app/log/page.tsx` — Server component fetches today's data, passes to `<CheckinForm initialData={data} />`
- Update `src/app/page.tsx` — Replace static card with data-driven `<CheckinCard />`

**Total: 9 new files, 2 modified files**

## Framer Motion Animations (Phase 2 scope)

Ship with 3 animations. Defer the rest to a polish pass.

| Element | Animation | Duration |
|---------|-----------|----------|
| Collapsible expand/collapse + chevron | height: 0 → auto, opacity fade, chevron rotate | 250ms ease-out |
| Habit toggle | scale spring: 1 → 1.15 → 1 | 200ms, spring stiffness: 500 |
| Save confirmation | Success toast/animation on save | 300ms |

**Deferred to polish:** Scale rating bounce, category completion glow, check icon path draw.

## UX Details

- **Collapsible defaults**: Collapse *complete* sections (all fields filled), expand *incomplete* or empty sections
- **Meditation dual-storage**: Toggle writes to `dailyHabits`, minutes writes to `dailyLogs.meditationMinutes`. When toggle is on, minutes input appears. When toggle is off, meditationMinutes is set to null on save.
- **Touch targets**: All interactive elements min 44px height
- **No required fields**: Everything optional, smart defaults (unchecked, empty)
- **Date**: Client-side `new Date()` determines "today", passed to Server Action
- **Date rollover**: On save, compare current date to the date the form was initialized with. If date has rolled over (past midnight), show a message: "It's a new day — refresh to start today's check-in."
- **"X / 16" counting**: A field counts as "logged" if it has a non-default value. Unchecked (false) = not logged. 0 for numeric = not logged. Unset rating = not logged.

## Save + Error Handling

- **Save button** at bottom of form: "Save Check-in" → calls Server Action with full form state
- **On success**: Success toast animation, button briefly shows checkmark
- **On failure**: Persistent error banner above save button: "Failed to save. Your changes are still here — try again." No auto-retry.
- **Upsert details**:
  - All fields upsert on every save — empty/cleared fields store as null
  - Use a Drizzle transaction wrapping the `dailyLogs` upsert and all `dailyHabits` upserts
  - Batch `dailyHabits`: loop of `onConflictDoUpdate` within the transaction (one per slug)

## Dashboard Check-in Card States

1. **No data**: Motivational text + "Start Today's Check-in" CTA, "0 / 16" counter (font-mono)
2. **Partial**: "X / 16 logged" + progress bar (bg-success), per-category completion indicators, "Continue Check-in" CTA
3. **Complete**: Success tint (bg-success/10), "Complete" badge, "View Today's Log" link

## Files to Modify

- `src/app/log/page.tsx` — Replace placeholder with server fetch + CheckinForm
- `src/app/page.tsx` — Replace static check-in card with CheckinCard

## Verification

1. Form renders all 16 fields across 6 collapsible categories
2. All toggles, ratings, and inputs update local state immediately
3. Save button persists all data in one server action call
4. Page reload pre-fills saved data correctly
5. Animations feel satisfying on mobile (test on phone)
6. Save failure shows visible error banner
7. Dashboard card reflects today's check-in progress
8. Date rollover detection works
9. `npx tsc --noEmit` passes
10. All touch targets ≥ 44px on mobile

## Review History

- **Skeptic review #1** (see FORUM.md) — Raised auto-save concerns, animation budget, file count, graceful degradation complexity. All addressed in this version.
- **Key changes from first draft:**
  - Auto-save → explicit save button
  - 6 animations → 3 (others deferred)
  - 15 files → 9 files (categories config-driven instead of per-file)
  - Graceful DB degradation → error page
  - Added: date rollover, transaction details, null handling, error UX
