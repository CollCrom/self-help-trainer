# self-help-trainer

A personal progress tracker for self-improvement — workouts (weightlifting and climbing), book reading, and other self-help habits.

If the user says "go", "start", or "begin": read `agents/orchestrator.md` and follow its activation instructions.

## Design Decisions

1. **Platform:** Web app (Next.js App Router on Vercel), mobile-first
2. **UI framework:** React + Tailwind CSS + shadcn/ui
3. **Database:** Neon Postgres (via Vercel Marketplace)
4. **ORM:** Drizzle ORM
5. **Auth:** None — single-user personal tracker. No `user_id` in schema (intentional).
6. **Dates:** Client-side local date. No timezone column.
7. **Units:** Miles for running distance.
8. **Tracking domains:**
   - Daily check-in (sleep, water, mood, habits — 16 metrics across 6 categories)
   - Lifting sessions (exercise, set number, reps, weight)
   - Climbing sessions (grade, style, sends/attempts)
   - Running sessions (distance in miles, duration)
   - Book reading (title, pages read, total pages, completion %)

## Architecture

**Tech stack:** Next.js 15 App Router, React, Tailwind CSS, shadcn/ui, Drizzle ORM, Neon Postgres

**Detailed plan:** See `plans/v1-plan.md` for current data model, UI structure, and build phases.

## Key Files

- `AGENTS.md` — Architecture, agent roles
- `agents/` — Agent role files (orchestrator, builder, designer, pm)
- `PROTOCOL.md` — Agent startup/shutdown procedure
- `FORUM.md` — Agent coordination and proposals

## Agents

| Role | Purpose |
|------|---------|
| orchestrator | Coordinates the build, manages agent spawns, tracks progress |
| builder | Implements features — API routes, database, components, data fetching |
| designer | Owns visual design, UX, layout, component styling, accessibility |
| pm | Suggests prioritized features, evaluates current state, proposes roadmap |
| skeptic | Reviews plans and proposals with a critical eye, flags overengineering and gaps |

## Roadmap

- [ ] Phase 1: Foundation (scaffold, DB, schema, layout, seed data)
- [ ] Phase 2: Daily check-in (form + dashboard card)
- [ ] Phase 3: Exercise logging (lifting, climbing, running + history)
- [ ] Phase 4: Reading tracker (books, pages, progress)
- [ ] Phase 5: Dashboard & polish (streaks, stats, charts)
- [ ] Phase 6: Deploy to Vercel
