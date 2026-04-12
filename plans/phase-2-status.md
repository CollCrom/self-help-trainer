# Phase 2 Status (as of 2026-04-11)

Living status doc for Phase 2. Companion to `phase-2-daily-checkin.md` (form architecture) and `phase-2-stitch-swap.md` (theme swap). Captures what actually shipped, what was added during polish, what's still open, and what the next session needs to know.

## Shipped (verified in code, NOT verified against a real DB)

### Theme swap (Pass 1 of `phase-2-stitch-swap.md`)
- Stitch "Tactile Journal" M3 token set lifted into `src/app/globals.css` `@theme inline` block
- Plus Jakarta Sans (headlines) + Newsreader (body, italic axis loaded) + Geist Mono (numerics)
- Material Symbols icon font via `<link>` in `<head>`, with `display=block` + preload hint
- Custom `@utility` defs: `bg-sunset-gradient`, `glass-nav`, `shadow-sunset` / `-sm` / `-xs`, `font-headline`, `font-body`
- Card primitive (`src/components/ui/card.tsx`) restyled: `bg-surface-container-lowest rounded-lg border border-outline-variant/10 shadow-sunset-xs`, font-headline titles
- Bottom nav redesigned: glass-blur root, sunset-gradient active pill, Material Symbols icons, `sr-only` label on active item
- 6 hard-coded category accent colors (`--color-category-sleep` through `--color-category-water`) for the form's category headers

### Daily check-in form (Pass 2 of `phase-2-daily-checkin.md`)
- 9 new files + 3 modified per the plan's file list
- 6 collapsible categories with per-category accent-colored headers
- 16 habit fields across 3 visual variants (toggle / numeric-progress / scale-rating) plus a dashed-notes card
- `src/lib/checkin-types.ts` is the `CATEGORIES` source of truth — adding a habit means editing this file
- Server Action `upsertCheckin(date, data, clientNowIso)` with date-rollover guard
- Sequential `onConflictDoUpdate` (neon-http has no interactive transactions)
- Meditation-minutes cleared to null when meditation toggle is off (dual-storage)
- Dashboard `<CheckinCard />` with 3 visual states (empty / partial / complete), gradient progress bar, per-category completion pips
- 3-animation budget: collapsible expand/collapse + chevron, habit toggle scale spring, save button success pulse
- `src/lib/db/index.ts` rewritten as a lazy `Proxy` so importing `db` from a module doesn't crash before the env-gated error page can render

### Polish added after the builder shipped (uncommitted at session end)
See `memory/builder.md` "Polish session (2026-04-11)" for the full list. Headline items:

- **Top app bar** (`src/components/top-app-bar.tsx`) on every route — time-based greeting + today's date + decorative `eco` icon
- **Daily-rotating inspiration quotes** (`src/lib/inspiration.ts`) — 12 attributed real quotes seeded by day-of-year
- **Page transitions** (`src/components/page-transition.tsx`) — Framer Motion 6px slide-up over 180ms keyed by pathname
- **Loading skeleton** (`src/app/loading.tsx`) — global Suspense fallback with pulsing card placeholders
- **Suspense-streamed dashboard** — `/` is no longer `force-dynamic`. Static shell + `<Suspense>` for the dynamic check-in card. `revalidate = 3600` for the daily quote
- **`src/app/dashboard-checkin.tsx`** — async server component owning the env check + DB query, plus matching skeleton
- **Section background lifts** in the form — each `<CategorySection>` wrapped in `bg-surface-container-low rounded-xl p-6`
- **Colored left borders** on dashboard cards: `rounded-lg border-0 border-l-4 border-l-X` where `border-0` is critical to avoid the diagonal cut artifact at rounded corners
- **Workouts and reading pages rewritten** to match the dashboard pattern (Material Symbols icons, italic Newsreader subtitles, colored card titles, colored left borders)
- **Material Symbols `display=block`** (was `swap`) to prevent FOUT
- **Domain card background tints removed entirely** — Stitch doesn't tint card backgrounds; visual distinction comes from text color + icon color + left border accent

## Verified

- `npx tsc --noEmit` clean
- `npx next build` clean
- All 4 routes return 200 with `DATABASE_URL` unset (the env-gated error path renders cleanly on `/log`)
- Compiled CSS confirmed to generate every M3 token utility, opacity modifiers, custom shadow variants, and the sunset gradient
- Material Symbols icons render correctly via the FILL/wght/GRAD/opsz axes
- Plus Jakarta + Newsreader fonts load via `next/font/google`

## NOT verified (needs Neon DB provisioned)

- Live `upsertCheckin` write path
- Form pre-fill on reload after a save
- Date rollover guard in practice (form opened pre-midnight, saved post-midnight)
- Drizzle `numeric()` string coercion in production-like data
- Sequential upsert behavior under partial failure (neon-http has no transactions)

## Plan gaps flagged by the Phase 2 builder's shutdown reflection

These are issues with the original `phase-2-daily-checkin.md` and `phase-2-stitch-swap.md` plans that the builder hit during implementation. They should be addressed in any future plan-driven build.

1. **`notes` field has no schema column.** Both plans referenced `notes` as the Variant C dashed-card field, but `daily_logs` has no `notes` column and `daily_habits.value` is boolean-only. Builder kept the UI and deferred persistence. **Fix**: add a `notes text` column to `daily_logs` in a small migration, OR formally remove the field from the form.
2. **`db/index.ts` needed a lazy Proxy rewrite** for the DATABASE_URL-missing error path to actually work. This wasn't in either plan but was load-bearing. The Phase 1 memory hinted at the symptom but didn't fix it. **Document the Proxy pattern as standard for any project that has env-gated DB routes.**
3. **Plan said "use a Drizzle transaction"** for the upsert, but neon-http does not support interactive transactions (`db.transaction` is a no-op). Builder used sequential `onConflictDoUpdate` calls in order. Acceptable for a single-user app. **Future plan should specify**: "neon-http: sequential upserts; switch to neon-serverless websocket driver if real atomicity becomes required."
4. **Drizzle `numeric()` columns return `string | null`**, not `number | null`. Coerce via `Number(val)` when reading and `String(val)` when writing. Plan didn't mention. The builder hit this and worked around it; should be a one-liner in the data layer notes.
5. **`export const dynamic = "force-dynamic"`** is needed on routes that read `process.env.DATABASE_URL` directly at the top level — Next 16 will otherwise try to statically prerender them. **Workaround**: move the env-reading code into an async server component wrapped in Suspense, like the post-builder polish did for `/`.
6. **Tailwind v4 compatibility aliases** for shadcn-style names (e.g. `--color-card`, `--color-border`) must be hex literals, not nested `var()` refs. Tailwind v4 cannot resolve nested vars inside `@theme inline` at utility-generation time. The plan now reflects this; record it for future plans.

## Operational TODOs (in priority order)

1. **Provision Neon Postgres**, set `DATABASE_URL`, run `npm run db:push` + `npm run db:seed`. Exercise the form end-to-end.
2. **Add the `notes text` column to `daily_logs`** if the user wants notes persisted (drizzle-kit migration), then update `actions.ts` and `queries.ts` to read/write it. The form already collects the value into state.
3. **Investigate the intermittent color flash** reported on 2026-04-11. See `memory/orchestrator.md` "Open issues" for the diagnostic plan. Most likely dev-mode HMR.
4. **Commit everything from this session.** The original Phase 2 builder's shipped code is uncommitted; so is all the polish work.
5. **Resolve the FORUM.md → Tailwind v4 markdown collision** by adding `@source` directives to `globals.css` excluding `*.md` files (long-term fix), or document the gotcha for future markdown writers (short-term fix).

## File-level inventory

### Created in Phase 2 (builder spawn)
- `src/lib/checkin-types.ts`
- `src/lib/db/queries.ts`
- `src/components/checkin/category-section.tsx`
- `src/components/checkin/habit-toggle.tsx`
- `src/components/checkin/numeric-input.tsx`
- `src/components/checkin/scale-rating.tsx`
- `src/components/checkin/dashed-notes.tsx`
- `src/components/dashboard/checkin-card.tsx`
- `src/app/log/checkin-form.tsx`
- `src/app/log/actions.ts`

### Created in polish session (post-builder)
- `src/components/top-app-bar.tsx`
- `src/components/page-transition.tsx`
- `src/lib/inspiration.ts`
- `src/app/loading.tsx`
- `src/app/dashboard-checkin.tsx`

### Modified in Phase 2 + polish
- `src/app/globals.css` — full theme rewrite + custom utilities + category accents
- `src/app/layout.tsx` — fonts, Material Symbols link, TopAppBar, PageTransition
- `src/app/page.tsx` — rewritten to be static shell + Suspense streaming
- `src/app/log/page.tsx` — env-gated error page + form rendering
- `src/app/workouts/page.tsx` — rewritten from Phase 1 placeholder
- `src/app/reading/page.tsx` — rewritten from Phase 1 placeholder
- `src/components/ui/card.tsx` — Stitch styling
- `src/components/bottom-nav.tsx` — Material Symbols, sr-only active label
- `src/lib/db/index.ts` — lazy Proxy rewrite
