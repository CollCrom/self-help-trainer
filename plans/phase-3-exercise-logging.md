# Phase 3 Plan Stub: Exercise Logging

**STATUS: Stub. Needs full plan before a builder spawn.** This file captures the known shape and the open questions to resolve. It is NOT yet at the level of detail of `phase-2-daily-checkin.md`.

## Goal

Three workout types (lifting, climbing, running) each with a logging form and a history view. Mobile-first, designed for in-the-moment entry between sets — not a desk-bound data entry tool.

## Existing schema (from Phase 1)

Already in `src/lib/db/schema.ts` and migrated. **Do not change without good reason.**

### `exercise_sessions` (parent table, type discriminator)
- `id` serial PK
- `date` date — local date the session happened
- `type` text enum: `"lift" | "climb" | "run"`
- `notes` text nullable
- `created_at` timestamp default now

### `lift_sets` (child of `exercise_sessions`)
- `id` serial PK
- `session_id` FK → `exercise_sessions.id` cascade delete
- `exercise` text — name of the exercise
- `set_number` integer — order within the exercise
- `reps` integer
- `weight` numeric (returns `string` in drizzle, see Phase 2 gotchas)

**Schema decision from skeptic review of v1 plan:** one row = one set. NOT an exercise summary. Multiple sets of the same exercise = multiple rows with the same `exercise` name and incrementing `set_number`.

### `climbing_logs` (child of `exercise_sessions`)
- `id` serial PK
- `session_id` FK → `exercise_sessions.id` cascade delete
- `grade` text — e.g. "V4", "5.11a"
- `style` text — e.g. "boulder", "sport", "trad", "top rope"
- `sends` integer — successful completions
- `attempts` integer — total tries

### `run_logs` (child of `exercise_sessions`)
- `id` serial PK
- `session_id` FK → `exercise_sessions.id` cascade delete
- `distance_miles` numeric (returns `string`)
- `duration_minutes` integer
- `notes` text nullable — **REDUNDANT with parent `exercise_sessions.notes`** per skeptic review. Phase 3 builder should pick one and remove the other.

## Routes to build

### `/workouts` (already exists as a placeholder)
- Already styled in the polish session: page header, 3 cards for Lifting / Climbing / Running with green left borders
- Needs to become a real history list grouped by date, with a "+ Log workout" CTA per type
- Each card currently has motivational empty-state text — replace with real session summaries when data exists

### `/workouts/lift/new`, `/workouts/climb/new`, `/workouts/run/new` (new)
- Three forms for logging a fresh session
- Each form creates an `exercise_session` row + child rows
- Save → redirect to `/workouts/<id>` or back to `/workouts`

### `/workouts/<id>` (new, optional for v1)
- Detail view for a single session
- Edit + delete actions
- Could defer to Phase 3.5 if scope creeps

## Form UX patterns to design

### Lifting form (the hardest)
The killer UX question for lifting: **how to enter many sets quickly between rests on a phone.** Options:
1. **One row per set, sequential entry.** User picks an exercise, adds set 1 (reps + weight), adds set 2 (defaults to set 1's reps + weight), etc. Quick add button after each set.
2. **One row per exercise, "X sets of Y reps at Z weight" template.** Faster to enter, less granular if reps/weight varied across sets.
3. **Workout template + log against template.** User picks a saved workout (e.g. "Push Day"), log fills in the exercise list, user just enters reps/weight per set.

**Stitch reference**: `/tmp/stitch-log-activity.html` shows an activity-type grid (Yoga / Run / Cycle / Strength) + intensity slider + "quick thought" textarea. That's a different model than what lifting needs — Stitch is logging a single workout's vibe, not individual sets.

**Recommendation for plan**: option 1 (one row per set) for fidelity. Make set entry as fast as possible (smart defaults from previous set, large touch targets, persistent +Set button).

### Climbing form (simpler)
Per session: list of problems/routes. Each entry = `grade`, `style`, `sends`, `attempts`. Add as you go.

### Running form (simplest)
Single entry per session: `distance_miles`, `duration_minutes`, `notes`. Optional auto-calc pace.

## Stitch design language to apply

The same Tactile Journal patterns from Phase 2:
- Sunset gradient pill save buttons (`bg-sunset-gradient text-white rounded-full font-headline`)
- Material Symbols icons (`fitness_center`, `landscape`, `directions_run` already used on the workouts page)
- Newsreader serif body, Plus Jakarta sans headlines
- Section background tonal lifts for grouping (e.g. wrap each exercise in `bg-surface-container-low rounded-xl p-6` like the form's category sections)
- Borderless inputs styled like the existing `<NumericInput>` (font-mono digits, focus ring on `primary-container`)
- Animated transitions via Framer Motion at the same budget as Phase 2 (3 animations max)

The Stitch `Log Activity` screen at `/tmp/stitch-log-activity.html` is the primary visual reference. It has:
- Activity-type button grid (square cards with icon + label)
- Intensity slider (custom-styled range input)
- Borderless serif textarea with focus ring
- Sunset save button with pulse dot

## Technical decisions to lock in before building

1. **Set entry model for lifting** — option 1 vs 2 vs 3 above. Recommend option 1.
2. **Notes field on `run_logs`** — keep or drop? Skeptic flagged as redundant with parent. Recommend drop, use parent only.
3. **Workout templates** — defer entirely to a later phase, or include lightweight "save as template" in Phase 3? Recommend defer.
4. **History view granularity** — show all sessions for the past N days, OR group by week / month, OR infinite scroll? Recommend simple last-30-days flat list, group by date.
5. **Single combined form vs three separate routes** — `/workouts/new` with type picker, OR three distinct routes `/workouts/lift/new` etc.? Recommend three routes — each form is meaningfully different and a unified form would be too tabbed.
6. **Server Action vs API route** — Phase 2 used Server Actions. Continue with Server Actions for consistency. `actions.ts` per route.
7. **Inline numeric stepper vs free-typed numeric input** — for reps/weight, do users tap +/- or type? Phase 2 uses typed inputs (Variant B). Recommend the same — typing is faster than tapping for varied weights, and the Stitch borderless input pattern is already built.

## Reuse from Phase 2

These primitives can be reused as-is:
- `<NumericInput>` for reps, weight, distance, duration, sends, attempts
- `<DashedNotes>` for session notes
- `<CategorySection>` collapsible wrapper if a workout form needs to group sub-sections (e.g. "Warmup", "Working sets", "Accessory")
- `Card` primitive with the Phase 2 styling (white, sunset shadow, ghost border)
- The full theme (no token changes needed)
- Save button pattern from `checkin-form.tsx` (sunset pill + status state machine + AnimatePresence error banner)

## File list (rough — refine before building)

### New
- `src/lib/exercise-types.ts` — types + per-workout-type configs
- `src/lib/db/queries-exercise.ts` — list / get / create queries for sessions and child tables
- `src/app/workouts/page.tsx` — REWRITE from current placeholder to real history list
- `src/app/workouts/lift/new/page.tsx`
- `src/app/workouts/climb/new/page.tsx`
- `src/app/workouts/run/new/page.tsx`
- `src/app/workouts/lift/new/lift-form.tsx` (client form)
- `src/app/workouts/climb/new/climb-form.tsx` (client form)
- `src/app/workouts/run/new/run-form.tsx` (client form)
- `src/app/workouts/lift/new/actions.ts` (Server Action)
- `src/app/workouts/climb/new/actions.ts`
- `src/app/workouts/run/new/actions.ts`
- `src/components/workouts/exercise-row.tsx` (new primitive, if needed for lifting set entry)
- `src/components/workouts/session-card.tsx` (history list item)

### Modified
- `src/app/workouts/page.tsx` — replace placeholder with real data fetching

## Plan gaps to resolve before spawn

Same kind of gaps the Phase 2 builder hit:
1. Confirm `notes` redundancy decision on `run_logs` and write the migration if needed
2. Document the lazy-Proxy `db` import pattern in the plan so the builder doesn't have to discover it
3. Specify Drizzle `numeric()` coercion explicitly in the data layer notes
4. Specify "neon-http: sequential upserts, no transactions" in the data layer notes
5. Decide on revalidation strategy: `/workouts` will need fresh data after a save — `revalidatePath('/workouts')` from the Server Action
6. Decide on the static-shell + Suspense pattern for `/workouts` (so it can be prefetched) vs `force-dynamic`

## Out of scope for Phase 3 (defer)

- Workout templates / saved routines
- Personal records tracking
- Stats and trends (Phase 5)
- Streak counting for workouts (Phase 5)
- Rest timer between sets
- Importing from Strava / Apple Health / etc.
- Multi-set "drop set" or "superset" patterns
- Exercise library / autocomplete
- Photos / progress pictures
