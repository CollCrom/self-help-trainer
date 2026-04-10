# Skeptic Memory

## Session 1 — 2026-04-10

### What I reviewed
- `plans/v1-plan.md` — the v1 build plan

### Key concerns raised
1. `daily_logs` wide table (18+ columns) will be painful to extend. Recommended hybrid: small wide table + EAV-style `daily_habits` table for booleans.
2. `lift_sets` schema is ambiguous -- unclear if a row is one set or an exercise summary.
3. Daily check-in form doesn't specify upsert behavior (editing today's existing entry).
4. No timezone handling for date-based unique keys.
5. 16 habits in v1 form is scope risk -- users stop logging when it's tedious.
6. No seed data mentioned for dev experience.
7. `user_id` intentionally dropped but not documented as a decision.

### Verdict
Thumbs sideways (leaning positive). Plan is pragmatic and well-phased, but the data model needs tightening before a builder starts.

### Learnings for next time
- The PM (author of the plan) made good decisions on auth and data architecture split. Worth acknowledging strengths clearly, not just poking holes.
- AGENTS.md and the plan have schema drift (AGENTS.md has `user_id`, plan drops it; AGENTS.md lacks running, plan adds it). Flag schema drift early -- builders will get confused about which is authoritative.

## Session 2 — 2026-04-10

### What I reviewed
- `plans/v1-plan.md` — v2 of the plan, updated after my first review

### Resolution of prior concerns
- All 7 concerns addressed. Hybrid daily model adopted, `lift_sets` clarified, upsert specified, timezone decided, seed data added, `user_id` omission documented.
- All 3 open questions answered (deploy story, mobile-first, miles-only).
- Concern #5 (16 habits) was addressed via UX constraints (collapsible sections, no required fields) rather than reducing scope. Acceptable approach.

### New observations (non-blocking)
1. Meditation "checkbox + minutes" maps to two tables (`daily_habits` + `daily_logs`). Builder needs to know this. Low severity.
2. `run_logs.notes` is redundant with `exercise_sessions.notes`. Trivial.
3. Phase 6 "mobile polish pass" contradicts "mobile-first from Phase 1." Cosmetic.

### Verdict
Thumbs up. Plan is ready for a builder to start Phase 1.

### Learnings for next time
- The orchestrator was responsive to all concerns and integrated them cleanly. The Key Decisions table and Data Model Notes are exactly the kind of artifact that prevents builder confusion.
- When raising concerns, specificity about the recommended fix matters. All 7 recommendations were actionable enough to implement directly.
- On re-review, be honest when concerns are resolved. Don't invent new blockers to justify the role. The plan improved meaningfully and deserves a clear thumbs up.
- Watch for subtle cross-table mapping issues (like the meditation checkbox+minutes spanning two tables). These are the things that cause real bugs in implementation even when the schema looks clean on paper.
