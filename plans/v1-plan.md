# self-help-trainer — v1 Plan

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Auth | **None** | Personal tracker, single user. Add later if needed. No `user_id` in schema — intentional. |
| Database | **Neon Postgres** via Vercel Marketplace | Provision during scaffold. |
| Data architecture | **Hybrid** | Core numeric fields on `daily_logs` table + flexible `daily_habits` EAV table for booleans. Structured session tables for exercises. |
| Dates | **Client-side local date** | Browser determines "today." Stored as date, no timezone column. |
| Units | **Miles** for running distance. No metric toggle needed. |
| Primary platform | **Mobile** | Design mobile-first. Desktop is secondary. |
| Deploy | **Local dev first** | Ship to Vercel in a later phase. |
| Design vibe | **Warm/organic** | Earth tones, rounded shapes, soft shadows. Not corporate. Revisit after initial use. |
| Animations | **Framer Motion** | Satisfying toggles, smooth expand/collapse, completion rewards on daily check-in. |
| Theme | **Custom shadcn** | Override CSS variables in globals.css. No default neutral gray. |

## Tracking Domains

### 1. Daily Check-in (one form, fill in each day)

| Category | Metric | Type |
|----------|--------|------|
| Water | Glasses/oz consumed | numeric |
| Sleep | Hours of sleep | numeric |
| Sleep | Recovery score | 1–5 scale |
| Sleep | Rest day | checkbox |
| Mental | Meditation/breathwork | checkbox + minutes |
| Mental | Mood rating | 1–5 scale |
| Mental | Journaling done | checkbox |
| Diet | Calories or meals tracked | numeric |
| Diet | Alcohol-free day | checkbox |
| Diet | Supplements taken | checkbox |
| Career | Deep work hours | numeric |
| Career | Learned something new | checkbox |
| Career | Screen time under goal | checkbox |
| General | Time outside / sunlight | checkbox |
| General | No phone in bed | checkbox |
| General | Stretching / mobility | checkbox |

**UX constraint:** All 16 ship in v1, but the form must feel like "check what you did today" — not a survey. Collapsible categories, smart defaults (unchecked/empty), tap-and-save. No field should be required.

### 2. Exercise Sessions (structured logging)

- **Lifting** — exercise name, set number, reps, weight (one row per set)
- **Climbing** — grade, style (boulder/sport/trad), result (send/attempt/flash), wall
- **Running** — distance (miles), duration (minutes)

### 3. Reading Tracker

- Book management (title, author, total pages, status)
- Daily pages-read entries → auto-calculates progress %

## Data Model

```
-- Core daily metrics (numeric/scale fields that benefit from direct columns)
daily_logs        → id, date (unique),
                    water_amount,
                    sleep_hours, recovery_score (1-5), mood (1-5),
                    meditation_minutes, calories, deep_work_hours,
                    created_at, updated_at

-- Flexible boolean/checkbox habits (EAV — easy to add new habits without migrations)
daily_habits      → id, date, habit_slug (text), value (boolean),
                    UNIQUE(date, habit_slug)
-- habit_slug values: rest_day, meditation, journaling, alcohol_free,
--   supplements, learned_new, screen_time_ok, time_outside,
--   no_phone_in_bed, stretching
-- NOTE: "meditation" is dual-storage — checkbox in daily_habits,
--   minutes in daily_logs.meditation_minutes. Builder must write both.

-- Exercise sessions
exercise_sessions → id, date, type (lift|climb|run), notes, created_at

lift_sets         → id, session_id, exercise (text), set_number (int),
                    reps (int), weight (numeric)

climbing_logs     → id, session_id, grade (text), style (text),
                    result (text), wall (text)

run_logs          → id, session_id, distance_miles (numeric),
                    duration_minutes (int)

-- Reading
books             → id, title, author, total_pages,
                    status (reading|completed|dropped),
                    started_at, finished_at

reading_entries   → id, book_id, date, pages_read
```

### Data Model Notes

- **No `user_id`** — intentional. Single-user app. Add auth + user_id later if needed.
- **Hybrid daily model** — `daily_logs` holds numeric/scale values (fast to query for charts). `daily_habits` holds booleans via EAV (easy to extend without migrations).
- **`lift_sets`** — one row = one set. `set_number` tracks order within an exercise. No ambiguous `sets` column.
- **Upsert behavior** — daily check-in form always upserts. If today's entry exists, pre-fill and allow editing.

## UI Structure

```
/ (Dashboard)
  ├── Daily check-in card (today's status, quick-fill)
  ├── Exercise summary card (recent sessions)
  ├── Reading progress card (current books)
  └── Streaks / trends overview

/log              → Daily check-in form
                    Collapsible sections: Sleep, Mental, Diet, Career, General, Water
                    Upsert: pre-fills if today's entry exists

/workouts/new     → Log a lift/climb/run session
/workouts         → Exercise history
/reading          → Book list + log pages
/trends           → Charts over time (later phase)
```

**Mobile-first:** Bottom nav, large touch targets (44px+), thumb-friendly form layout.

## Build Phases

### Phase 1 — Foundation
- Scaffold Next.js + Tailwind + shadcn/ui + Drizzle
- Provision Neon Postgres via Vercel Marketplace
- Schema + migrations for all tables
- Basic layout (bottom nav, responsive mobile-first shell)
- Seed script with sample data for dev

### Phase 2 — Daily Check-in
- Daily log form with collapsible categories
- Upsert behavior (pre-fill existing entries)
- Dashboard card showing today's check-in status

### Phase 3 — Exercise Logging
- Lifting session form (add exercises, sets per exercise)
- Climbing session form
- Running session form
- Exercise history list

### Phase 4 — Reading Tracker
- Add/manage books
- Log pages read
- Progress bars per book

### Phase 5 — Dashboard & Polish
- Streaks (consecutive days with check-in)
- Summary stats (weekly/monthly)
- Charts/trends

### Phase 6 — Deploy
- Ship to Vercel
- Cross-device QA pass
