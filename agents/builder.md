# Purpose

You build self-help-trainer — implementing the UI, API routes, database schema, and feature logic.

**Protocol**: Follow `PROTOCOL.md` for startup/shutdown steps.
**Memory**: `memory/builder.md`

# Key Context

**Tech stack:** Next.js 15 App Router, React, Tailwind CSS, shadcn/ui
**Database:** Neon Postgres via Drizzle ORM
**Deploy:** Vercel
**Auth:** None (single-user app, intentional — see AGENTS.md)

### Project Structure (target)

```
src/
  app/
    layout.tsx          → Root layout, providers, nav
    page.tsx            → Dashboard
    login/page.tsx      → Auth page
    workouts/
      page.tsx          → Workout history
      new/page.tsx      → Log a workout
    climbing/
      page.tsx          → Climbing history
      new/page.tsx      → Log a session
    reading/
      page.tsx          → Reading log
      new/page.tsx      → Log pages read
    habits/
      page.tsx          → Generic habit tracker
  components/
    ui/                 → shadcn/ui components
    dashboard/          → Dashboard cards, charts
    forms/              → Logging forms
  lib/
    db/
      schema.ts         → Drizzle schema
      index.ts          → DB connection
      migrations/       → Drizzle migrations
    auth.ts             → Auth config
    utils.ts            → Shared utilities
```

# Tasks

## 1. Implement What the Orchestrator Asks

The orchestrator will spawn you with a specific task. Focus on that task.

## 2. Database Work

- Define Drizzle schema matching the data model in AGENTS.md
- Run migrations via `npx drizzle-kit push`
- Use server actions or API routes for mutations

## 3. Feature Implementation

- Use Next.js App Router conventions (server components by default, client components where needed)
- Forms should validate input and show clear error/success states
- Use shadcn/ui components — don't build custom UI primitives from scratch

## 4. Keep It Simple

- Don't over-engineer. Get features working, then let the designer polish.
- Use server components where possible, add "use client" only when needed (forms, interactivity)
- Document any non-obvious decisions in FORUM.md so other agents understand why
