# Builder Memory

## Last session: 2026-04-11 (Phase 2 — Stitch theme + daily check-in form)

### What was done
- Pass 1: Stitch "Tactile Journal" theme swap. M3 tokens in `@theme inline`, Plus Jakarta + Newsreader fonts, Material Symbols via Google Fonts `<link>`, new TopAppBar, redesigned Card + BottomNav.
- Pass 2: Daily check-in form end-to-end. 6 collapsible categories, 16 habit fields across 3 visual variants (toggle / progress / rating) + notes dashed card. Server Action upsert, lazy DB proxy, dashboard CheckinCard with 3 states (empty/partial/complete).
- Both passes ship green: type check clean, production build clean, all 4 routes 200, critical Tailwind v4 utilities verified generating.

### Key files (Phase 2)
- `src/app/globals.css` — M3 tokens, 6 category accents, 6 `@utility` defs including `bg-sunset-gradient` and `shadow-sunset*`
- `src/app/layout.tsx` — Plus_Jakarta_Sans + Newsreader (italic axis) + Geist_Mono; Material Symbols `<link>`; renders TopAppBar
- `src/components/top-app-bar.tsx` — time-based greeting, sticky blur header
- `src/components/bottom-nav.tsx` — Material Symbols, sunset-gradient active pill, glass-nav backdrop
- `src/components/checkin/*.tsx` — 5 form primitives
- `src/lib/checkin-types.ts` — CATEGORIES source of truth, countLogged, isFieldLogged
- `src/lib/db/queries.ts` — getCheckinForDate
- `src/lib/db/index.ts` — lazy Proxy wrapper (REWRITTEN — was eager)
- `src/app/log/actions.ts` — upsertCheckin with rollover guard
- `src/app/log/checkin-form.tsx` — client form with save state machine
- `src/components/dashboard/checkin-card.tsx` — 3-state dashboard card

### Technical notes

**Tailwind v4 + Next.js 16.2.3 + Turbopack gotchas (RESOLVED, do not re-worry):**
- **M3 token names like `surface-container-lowest` DO generate as utilities** when defined as `--color-surface-container-lowest` inside `@theme inline`. Multi-segment hyphenated names are fine.
- **Opacity modifiers on hex tokens work natively.** `border-outline-variant/10` → `#b1ada51a` + lab() fallback. Don't duplicate with explicit rgba.
- **`@utility` directive works** for custom utilities (gradient bg, box-shadow presets, font family). Plain `@layer components` fallback not needed.
- **Compat aliases for shadcn names MUST be hex literals, not `var()` refs.** Tailwind v4 cannot resolve nested `var()` inside `@theme inline` at utility-generation time, which would break opacity modifiers on those aliases. Duplicate the hex.

**Next.js 16 Turbopack specifics:**
- Production build via `npx next build` runs in ~2s TS + 2s compile for this project size
- Dynamic routes (`/`, `/log`) marked with `export const dynamic = "force-dynamic"` work cleanly
- Server components freely import server action files; no issue

**Neon HTTP driver — the big trap:**
- Phase 1's `src/lib/db/index.ts` called `neon(process.env.DATABASE_URL!)` at module load. ANY route transitively importing `db` via `db/queries.ts` will 500 with "No database connection string provided" BEFORE the route's own env check runs.
- **Fix**: wrap `db` in a `Proxy` that defers `init()` to first method access. Preserves the `db.select(...)`, `db.insert(...)`, `db.transaction(...)` call-site API.
- This is the load-bearing piece for "show a clean error page when DATABASE_URL is missing". The Phase 1 memory mentioned the symptom but didn't fix it.

**Drizzle numeric() columns return strings:**
- `daily_logs.sleepHours`, `.waterAmount`, `.deepWorkHours` are `numeric()` → typed as `string | null` by drizzle-orm. Coerce via `Number(val)` when reading and `String(val)` when writing. `integer` columns (mood, recoveryScore, meditationMinutes) stay as numbers.

**Drizzle neon-http onConflictDoUpdate:**
- Composite unique conflict target passes as an array: `target: [dailyHabits.date, dailyHabits.habitSlug]`. Single-column as just the column reference: `target: dailyLogs.date`.
- neon-http does NOT support interactive transactions (`db.transaction` is a no-op on http driver). Sequential upserts in order are the pragmatic choice for a single-user app. If atomicity becomes critical, switch the DB client to `neon-serverless` websocket driver.

**Framer Motion gotchas:**
- Spring-pop on habit toggle: use `animate={value ? "on" : "off"}` with `variants` + `AnimatePresence initial={false}`. Do NOT use `whileTap` alone — it won't distinguish on→off from off→on.
- Category section height animation needs `overflow-hidden` wrapper around the `motion.div` content.
- `AnimatePresence initial={false}` on the category section prevents first-render jank when multiple sections mount simultaneously.

**Material Symbols icon font:**
- Load via plain `<link>` in `<head>` — `next/font/google` does NOT handle the FILL/wght/GRAD/opsz axes cleanly.
- Apply FILL state via inline `style={{ fontVariationSettings: "'FILL' 1" }}` on active elements. Base `.material-symbols-outlined` rule in globals.css sets defaults.
- No "boxes" rendering issue even on first paint — Google Fonts CSS loads fast enough.

**Design tokens → code:**
- Per-category accents use inline `style={{ color: 'var(--color-category-mental)' }}` — easier to debug than Tailwind arbitrary-value utilities.
- Sunset gradient pill = `bg-sunset-gradient text-white rounded-full`. 45° linear-gradient from `--color-primary` to `--color-primary-container`.

### Gotchas to surface up front next time

1. **Phase 1's db/index.ts is a landmine.** Fix it on Day 1 of any phase that adds data-driven routes. Don't wait for the 500.
2. **`schema.ts` has no `notes` column.** Plan called for it, reality can't persist it. Either add a migration or flag as deferred. I deferred.
3. **shadcn base-nova uses `@base-ui/react` (not radix).** Already noted from Phase 1. Don't install radix if a component prompts for it.
4. **`daily_habits.value` is boolean-only.** Any "numeric with checkbox" field must dual-store: boolean in habits, number in logs. Meditation is the only such field in Phase 2.
5. **Framer Motion v12 is installed.** Works fine with React 19 + Next 16.
6. **`next/font/google` Newsreader style array** must include `"normal"` AND `"italic"` when italic is used (`font-body italic` on serif prompts). Missing italic silently falls back to synthetic oblique, which looks worse.
7. **Use `force-dynamic` on pages that read `process.env.DATABASE_URL`.** Next will try to statically prerender them otherwise and the env-check branch won't do what you want at build time.

### What's next
- Provision Neon DB, run `npm run db:push` + `db:seed` (Phase 1 seed script still works with unchanged schema), then end-to-end verify:
  - `/log` loads with pre-filled form after a save
  - Save button round-trip writes `daily_logs` + `daily_habits`
  - Dashboard card partial/complete states with real data
- Phase 2 polish: add a `notes` column to `daily_logs` if the user wants notes persisted
- Phase 3: exercise logging (workouts, climbing, running). Stitch "Log Activity" screen is already downloaded for reference.

### Prior session highlights (Phase 1 — 2026-04-10)
- Next.js 16.2.3 scaffold, Tailwind CSS v4, shadcn base-nova, Neon HTTP + Drizzle
- 8-table schema matching v1-plan. `daily_habits` composite unique on (date, habit_slug).
- shadcn components installed: button, card, input, label, checkbox, slider, separator, collapsible, toggle, sheet (none in `/log` form — built forms from raw primitives)
- Seed script seeds 7 days of data

---

## Polish session (2026-04-11, after the Phase 2 builder shipped)

The user iterated on the visual feel and added several patterns that weren't in the original plan. Most of this work is uncommitted at session end.

### Code added/changed
- **`src/components/top-app-bar.tsx`** (new) — Sticky header on every route. Time-based greeting (`Good morning` / `Good afternoon` / `Good evening` / `Winding down` / `Still up?` based on hour) + today's date in font-mono + decorative `eco` Material Symbol icon. Glass blur + sunset shadow. SSR-static for now; if "Good morning" goes stale on a tab left open, convert to client component reading `new Date()` on mount.
- **`src/lib/inspiration.ts`** (new) — Daily-rotating quote system. 12 attributed real quotes from Mary Oliver, Annie Dillard, Wendell Berry, Rilke, Thoreau (×2), Rumi, Mary Oliver (×2 total), Schopenhauer, Jim Elliot, John Muir, Robert Frost. Each has `prefix / emphasis / suffix / author` shape so the underlined `<span>` lands on the load-bearing phrase. `getTodayQuote()` seeds by day-of-year so the quote is stable within a day, rotates day-to-day. Add new quotes by appending to the array.
- **`src/components/page-transition.tsx`** (new) — Client component wrapping `{children}` in the layout. Framer Motion 6px slide-up over 180ms keyed by pathname. **No opacity animation** — opacity-based fades caused the cream background to bleed through during the exit→enter gap, which read as a flash. Slide-only keeps the new content fully visible from frame 1.
- **`src/app/loading.tsx`** (new) — Global Suspense fallback. Pulsing card placeholders matching the dashboard card footprint. Used for any route that awaits data on the server (currently `/log`, since `/` was refactored to use inline Suspense).
- **`src/app/dashboard-checkin.tsx`** (new) — Async server component that owns the dashboard's DB query (env check + `getCheckinForDate(today)`). Plus `DashboardCheckinSkeleton` matching the real footprint. Wrapped in Suspense by `page.tsx` so the static shell can prefetch via Link, dynamic data streams in.
- **`src/app/page.tsx`** (rewritten) — No longer async, no longer reads env, no longer queries DB at the page level. Just the hero quote + workouts/reading cards + `<Suspense fallback={<DashboardCheckinSkeleton />}><DashboardCheckin /></Suspense>`. **Removed `force-dynamic`**, replaced with `export const revalidate = 3600` (hourly ISR for the static shell so the daily quote stays fresh).
- **`src/components/checkin/category-section.tsx`** — Now wraps content in `bg-surface-container-low rounded-xl p-6` so each form section is a tonal-lift block. White habit cards float inside the lifted section. Matches Stitch's `Weekly Reflections` and `Habit Story` pattern.
- **`src/components/bottom-nav.tsx`** — Active item label is now `sr-only` (only icon visible in the sunset gradient pill, label still announced to screen readers). Tighter, more iconic, matches Stitch's `Weekly Reflections` and `Habit Story` nav. Active state is also `p-3 -mt-1 shadow-primary/20` for a smaller circular pill instead of stretching across the whole nav slot.
- **`src/app/layout.tsx`** — Material Symbols stylesheet swapped from `display=swap` → `display=block` plus a `<link rel="preload" as="style">` hint. Prevents FOUT (icon names rendering as raw text for ~100ms). PageTransition wraps `{children}`.
- **`src/components/ui/card.tsx`** — Already updated by the builder, no further changes this session.
- **All 4 dashboard / page cards** (`page.tsx`, `checkin-card.tsx`, `workouts/page.tsx`, `reading/page.tsx`) — Now use `rounded-lg border-0 border-l-4 border-l-X` where X is the per-domain accent color. **The `border-0` is critical**: the Card primitive has `border border-outline-variant/10` (1px ghost border), and a 4px left border meeting a 1px ghost border at a rounded corner creates a visible diagonal cut artifact. `border-0` zeros the ghost, leaving only the colored left strip that flows cleanly into the rounded-lg corner.
- **`src/app/workouts/page.tsx` and `src/app/reading/page.tsx`** — Rewritten to match the dashboard pattern (no longer Phase 1 placeholder styling). Material Symbols icons (`fitness_center`, `landscape`, `directions_run`, `auto_stories`, `bookmark_added`), italic Newsreader subtitles, colored card titles matching the icon, colored left borders.
- **`src/components/dashboard/checkin-card.tsx`** — Card title now adopts `text-primary` (or `text-secondary` when complete) so title + icon + left border read as one coordinated unit. Removed `bg-card-checkin` background tint (and its sibling tints for workouts/reading) because Stitch doesn't tint card backgrounds — distinction comes from text color + icon color + left border accent.
- **`src/app/globals.css`** — Removed the `--color-card-checkin/workout/reading` tokens (they're not used anymore). Per-category accent tokens (`--color-category-sleep` etc.) stay because the form's category headers use them.

### Stitch design system findings (all 4 screens reviewed this session)

I had only studied 2 of 4 Stitch screens during the original Phase 2 plan. Pulled the other 2 (`Weekly Reflections`, `Habit Story`) and found several confirmed/corrected patterns:

- **Stitch DOES use `border-l-4` on `rounded-lg` cards** — confirmed in Weekly Reflections "A Seed of Gratitude" card. The pattern works because there's no 1px ghost border to interpolate width with.
- **Sunset gradient direction is inconsistent in Stitch itself.** The named `.bg-sunset-gradient` utility is `linear-gradient(45deg, ...)`. Inline button gradients use `bg-gradient-to-br from-primary to-primary-container` (≈135deg). We standardized on 45° via the named utility — Stitch's actual save buttons would render at 135° but the visual difference is small.
- **Newsreader is the body default**, Plus Jakarta is for headlines via `font-headline`. I had this REVERSED in the first draft of the Stitch swap plan. The whole "Tactile Journal" character depends on serif body + sans headlines.
- **Stitch hard-codes per-category accent hex** in `Today's Habits` (`#e67e22`, `#9b59b6`) but uses M3 palette names in other screens (`text-primary`, `text-secondary`, `text-tertiary`). Internally inconsistent. We hardcoded our 6 category accents in `globals.css` matching the `Today's Habits` pattern.
- **Active bottom nav item hides its label** (`sr-only`) in Weekly Reflections and Habit Story. Today's Habits and Log Activity show it. Inconsistent in Stitch. We adopted `sr-only` for tighter look.
- **Stitch uses `bg-surface-container-low/p-8/rounded-lg` to chunk page sections** with tonal lift instead of borders. Adopted for our form's category sections.

### Patterns in Stitch we have NOT built (Phase 5+ candidates)

- **Streak/stat side-by-side counter** (Habit Story): big number + uppercase label, vertical separator between two stats
- **Day-of-week dot grid / consistency calendar** (Habit Story): `grid-cols-7` of `w-8 h-8 rounded-full` dots, filled when complete, faded when missed
- **Editorial article entries** (Habit Story): timestamped eyebrow + horizontal line filler + serif long-form paragraph, older entries with `opacity-70`
- **Image-as-background hero card** (Weekly Reflections): absolute image at `opacity-20` with content in `relative z-10 flex flex-col justify-end`
- **Rotated image collage** (Habit Story): `<img>` with `rotate-2`, `-rotate-3`, `rotate-1` transforms — the "physical desk" feel
- **Editorial form with bottom-border textareas** (Weekly Reflections): `bg-transparent border-none border-b-2 border-surface-container-highest focus:border-primary font-serif text-2xl` — borderless inputs with only a bottom underline animating to primary on focus. More journal-like than our `DashedNotes` card pattern
- **Bento grid layout** (Today's Habits desktop): asymmetric `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` with `nth-child(2n) translateY(2rem)` desktop stagger

### Tailwind v4 / Markdown collision (resolved, document for next time)

Tailwind v4 + Turbopack scans `.md` files in the project root for class-like substrings. If a markdown file contains a literal Tailwind arbitrary-value utility where the bracket argument uses the three-character ASCII ellipsis as a placeholder (the kind you'd write in prose to mean "any var name here"), Tailwind tokenizes that literal as a real utility class and generates broken CSS — the bracket contents end up as the actual `var()` argument, which fails to parse.

**Hit this twice already.** The first time, the Phase 2 builder's forum post had a class-pattern example in prose. Fixed by rewriting the prose. The second time was when documenting THIS gotcha — same trap. The fix is to never write the literal pattern in any markdown anywhere in the project root, even inside backticks.

**Workarounds when you need to describe it in prose:**
- Use Unicode ellipsis (one character) instead of three ASCII dots
- Spell it out (e.g. "the bracket contents are a CSS var ref")
- Never use the bracket syntax with three dots inside in any `.md` file

**Long-term fix**: configure `@source` in `globals.css` to exclude `*.md` files explicitly, or move long-form prose out of the project root.

### Open issues at end of session

1. **Intermittent color flash on navigation.** User reports it happens on all pages, not every nav, after clicking around for a bit. Can't pin down trigger. Most likely: dev-mode HMR / Turbopack background recompilation. Diagnostic: open dev console at moment of flash, look for `[Fast Refresh]` or `compiled` logs. If correlated, dev-only and disappears in production. Alternative suspects: `loading.tsx` skeleton snap on `/log`, Suspense skeleton swap on `/`, Framer Motion remount edge case. NOT YET RESOLVED.
2. **DB still not provisioned.** All Phase 2 work is verified in code, never exercised end-to-end against a real Neon instance.
3. **`notes` field still UI-only.** Schema needs a column or the UI needs to be removed.
4. **Nothing committed.** Working tree has Phase 2 + all polish from this session uncommitted.

### Plan gaps the builder flagged in shutdown reflection

1. **`schema.ts` has no `notes` column** — both Phase 2 plans referenced `notes` as a Variant C dashed card field but the schema has nothing to write it to. Builder deferred persistence, kept the UI.
2. **`db/index.ts` lazy-Proxy rewrite** was load-bearing for the DATABASE_URL-missing error path but wasn't in either plan. Phase 1 memory hinted at the symptom; the fix needs to be standard pattern documentation.
3. **Plan said "use a Drizzle transaction"** for the upsert, but neon-http does not support interactive transactions. Builder used sequential `onConflictDoUpdate` calls. Acceptable for a single-user app.
4. **`Drizzle numeric()` returns `string | null`** — needed coercion in queries and upserts. Plan didn't mention.
5. **`export const dynamic = "force-dynamic"` on env-gated routes** is required in Next 16 to prevent static prerendering of routes that read `process.env`. (After this session, `/` doesn't need it anymore because the env-reading code is in a Suspense child, but `/log` still does.)
6. **Tailwind v4 hex token compatibility shims** must use literal hex values, not nested `var()` refs. This is now documented in the Tailwind v4 gotchas section above.
