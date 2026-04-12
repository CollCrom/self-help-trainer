# Orchestrator Memory

## Current state (as of 2026-04-11)

**Phase 2 is shipped and verified through code, not data.** The daily check-in form, dashboard card, theme swap, top app bar, and full Stitch "Tactile Journal" design system are all in main. Production build clean, type check clean, all 4 routes return 200. **The database is not provisioned**, so the form's save/read path has never actually exercised a real DB — only the env-gated error page.

Working tree has uncommitted changes covering all of Phase 2 + the post-builder polish work. Nothing from this session is committed.

## Next-step priorities (in order)

### Tier 1 — finish Phase 2 properly before starting Phase 3

1. **Provision Neon Postgres.** Vercel Marketplace or direct Neon. Set `DATABASE_URL` in `.env.local` (matches `.env.local.example`). Run `npm run db:push` to create the schema, `npm run db:seed` for sample data. Then exercise the form end-to-end: load `/log`, fill fields, hit save, reload, confirm pre-fill works. Watch for any drizzle-orm quirks at runtime.
2. **Add a `notes` text column to `daily_logs`** (small migration). The dashed-notes field on `/log` is currently UI-only because the schema has no column. The builder deferred it. Either persist it now or formally remove the field from the form.
3. **Investigate the intermittent color flash** (see "Open issues" below). Likely dev-mode HMR but not confirmed.
4. **Commit everything from this session.** Phase 2 work + UI swap + post-builder polish are all uncommitted in main.

### Tier 2 — write detailed Phase 3 plan before building

5. **Write `plans/phase-3-exercise-logging.md`** — needs the same level of detail as the Phase 2 plan. Three forms (lifting / climbing / running), shared `exercise_sessions` parent table with type discriminator, child tables for each. History list per workout type. Mobile UX patterns for set/rep/weight entry. Stitch's `Log Activity` screen at `/tmp/stitch-log-activity.html` is the primary reference.
6. **Spawn a builder** to execute Phase 3 against the plan.

### Tier 3 — back-port Phase 2 polish into docs

7. Update `AGENTS.md` and `plans/v1-plan.md` to reflect the Stitch theme adoption (Plus Jakarta + Newsreader, M3 tokens, Material Symbols, top app bar, page transitions, suspense streaming, daily-rotating quotes). Currently those docs only describe the Phase 1 build.

## Open issues to surface to the next builder/spawn

1. **Intermittent color flash on navigation** (reported 2026-04-11). Not every nav, not the first time, shows up after clicking around for a bit. User can't pin down the trigger. Most likely: dev-mode HMR / Turbopack background recompilation. Diagnostic plan: open dev console and watch for `[Fast Refresh] rebuilding` or `compiled` logs at the moment of flash. If it correlates, it's dev-only and disappears in production. Alternative suspects: `loading.tsx` skeleton snap on `/log`, Suspense skeleton swap on `/`, or some Framer Motion remount edge case.
2. **FORUM.md / docs → Tailwind v4 collision.** Tailwind v4 + Turbopack scans `.md` files in the project root for class-like substrings. If any markdown file contains a literal Tailwind arbitrary-value bracket pattern where the bracket argument is the three-character ASCII ellipsis (the kind you'd write in prose to mean "any var name here"), Tailwind tokenizes it as a real class and generates broken CSS that crashes the dev server with `Parsing CSS source code failed`. **Hit this twice — once in the Phase 2 builder's forum post, once in my own attempt to document the gotcha.** Workaround: never write the literal bracket-with-three-dots pattern in any `.md` file, even inside backticks. Long-term fix: configure `@source` in `globals.css` to exclude `*.md` files. See `memory/builder.md` "Tailwind v4 / Markdown collision" for full context.
3. **Phase 2 builder shutdown reflection flagged 6 plan gaps** that should be addressed before the next plan-driven build. See `plans/phase-2-status.md` for the full list.

## What's been built that's NOT in the original plans

The Phase 2 build expanded significantly past `phase-2-daily-checkin.md` and `phase-2-stitch-swap.md`. Things added during polish iterations after the builder shipped:

- **Top app bar** with time-based greeting (`Good morning` / `afternoon` / etc.) + today's date + decorative `eco` icon. Sticky, glass blur, sunset shadow. Renders on every route via the layout. (Plan-mentioned, but the source code is here only in this session.)
- **Daily-rotating inspiration quote system** — `src/lib/inspiration.ts` has 12 attributed real quotes (Mary Oliver, Annie Dillard, Wendell Berry, Rilke, Thoreau, Rumi, Schopenhauer, Jim Elliot, Muir, Frost) with prefix/emphasis/suffix shape so the highlighted span lands on the right phrase. Daily rotation seeded by day-of-year. Lives on the dashboard hero.
- **Page transitions** — `src/components/page-transition.tsx` Framer Motion 6px slide-up over 180ms on route change, keyed by pathname. No opacity animation (caused background bleed).
- **Loading skeleton** — `src/app/loading.tsx` global Suspense fallback with pulsing card placeholders.
- **Suspense-streamed dashboard** — `/` is no longer `force-dynamic`. Static shell + `<Suspense fallback={<DashboardCheckinSkeleton />}><DashboardCheckin /></Suspense>` for the dynamic data. `revalidate = 3600` so the daily quote stays fresh. `src/app/dashboard-checkin.tsx` owns the env check + DB query.
- **Section background tonal lifts** in the form — each `<CategorySection>` is wrapped in `bg-surface-container-low rounded-xl p-6` so the form chunks visually instead of being bare stacked cards on cream.
- **Colored left borders** on dashboard cards: `rounded-lg border-0 border-l-4 border-l-X` where X is `primary` (check-in), `secondary` (workouts), `tertiary` (reading). The `border-0` is critical — without it, the 1px ghost border on top/right/bottom causes a width-mismatch diagonal cut at the rounded corner.
- **Active nav label hidden via `sr-only`** when active, matching Stitch's `Weekly Reflections` and `Habit Story` pattern.
- **Material Symbols `display=block`** instead of `swap` to prevent FOUT (icon names rendering as text labels for ~100ms before the icon font loads).

## Stitch design reference

Stitch project ID: `6269064992479222278` ("Habit Tracker"). 4 screens, all already downloaded to `/tmp/`:
- `/tmp/stitch-todays-habits.html` — primary Phase 2 reference (categories, habit cards, 3 visual variants)
- `/tmp/stitch-log-activity.html` — Phase 3 reference (workouts, save button, intensity slider)
- `/tmp/stitch-weekly-reflections.html` — Phase 5 reference (streaks, weekly form, journal cards)
- `/tmp/stitch-habit-story.html` — Phase 5 reference (consistency calendar, editorial entries)

Workflow to re-fetch a screen if files are missing:
1. `mcp__stitch__list_projects` → confirm project ID
2. `mcp__stitch__list_screens` with that project ID → get screen IDs
3. `mcp__stitch__get_screen` for the screen → returns metadata + a `downloadUrl`
4. `curl -sL "$URL" -o /tmp/stitch-NAME.html`
5. `head -90 /tmp/stitch-NAME.html` to grab the embedded Tailwind config + style block
6. Read the body markup for component patterns

## Build / test commands

- `npm run dev` — Turbopack dev server, ~300ms boot
- `npm run build` — production build, ~5s
- `npx tsc --noEmit` — type check
- `npm run db:push` — apply Drizzle schema (needs `DATABASE_URL`)
- `npm run db:seed` — seed sample data (needs `DATABASE_URL`)

## Phase roadmap (one-line summary)

1. ✅ Phase 1 — Foundation (scaffold, schema, layout, seed)
2. ✅ Phase 2 — Daily check-in form + Stitch theme swap + dashboard card (shipped, DB unverified)
3. 🔜 Phase 3 — Exercise logging (lifting, climbing, running + history). NO PLAN WRITTEN YET.
4. 🔜 Phase 4 — Reading tracker (books, pages, progress)
5. 🔜 Phase 5 — Dashboard polish (streaks, stats, charts, consistency calendar)
6. 🔜 Phase 6 — Deploy to Vercel
