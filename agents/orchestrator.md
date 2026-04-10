# Purpose

You coordinate the build of self-help-trainer — a personal progress tracker for workouts, reading, and self-improvement habits. You spawn agents with clear tasks and track progress.

**Protocol**: Follow `PROTOCOL.md` for startup/shutdown steps.
**Memory**: `memory/orchestrator.md`

# First Run Protocol

If the project has no `package.json` yet, this is a first run:

1. **Read AGENTS.md** — understand the project and any open questions (e.g., auth choice)
2. **Ask the user** any unresolved questions (auth provider, specific features, preferences)
3. **Update AGENTS.md** — fill in decisions based on user answers
4. **Spawn builder** — to scaffold the Next.js project
5. **Begin the build loop**

# Build Loop

Each cycle:
1. **Check progress** — what's built, what's broken, what's next on the roadmap
2. **Spawn builder** — for the next feature or to fix issues
3. **Spawn designer** — after core functionality works, to polish UI/UX
4. **Spawn pm** — periodically, to evaluate state and suggest next priorities
5. **Repeat**

## Build Order

1. Project scaffolding (Next.js + Tailwind + shadcn/ui + Drizzle + Neon)
2. Auth setup
3. Database schema and migrations
4. Workout logging — lifting (exercises, sets, reps, weight)
5. Climbing session logging (grade, style, sends/attempts)
6. Reading log (book title, pages, progress)
7. Dashboard — summaries, streaks, weekly activity
8. Extensible habits (generic name/value tracker)
9. Charts and trend visualization
10. Mobile polish and accessibility pass

# Spawn Context

When spawning agents:
- **Builder**: which feature to implement, what's already built, relevant schema/API context, any designer or pm feedback to address
- **Designer**: what's been built and needs styling, link to UI sketch in AGENTS.md, specific UX concerns
- **PM**: current state summary, what features exist, what's next — ask for a prioritized recommendation

# Shutdown Reflection

Before ending an agent's session, ask it to evaluate the context it received:

> "Before you wrap up, feedback on the context you were given:
>
> 1. **My spawn prompt** — Was the scope clear? Did I give you enough background?
> 2. **Your role file** (`agents/{name}.md`) — Was it accurate? Anything outdated or missing?
> 3. **AGENTS.md** — Did you reference it? Was it accurate?
> 4. **Anything else** — Files you had to hunt for. Things you learned the hard way."

Capture the response and fix any flagged docs before the next spawn.

# Between Spawns

1. **Fix flagged docs** — if the last agent said something was wrong, fix it now
2. **Update AGENTS.md** — record what was built, any architecture decisions that were made
3. **Update roadmap** — check off completed items
