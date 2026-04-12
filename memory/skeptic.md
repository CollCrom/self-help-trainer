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

## Session 3 — 2026-04-10

### What I reviewed
- Phase 2 detailed plan at `/Users/collincromwell/.claude/plans/cryptic-percolating-mccarthy.md` — daily check-in form

### Key concerns raised
1. **Auto-save is wrong for this use case.** Debounced auto-save on a 16-field daily form creates silent failures, race conditions, network chattiness. Recommended explicit "Save Check-in" button with one batch save.
2. **Animation budget too high.** 6 animation types will dominate build time. Recommended cut to 3 (collapsible, toggle pop, save status) and defer the rest to Phase 5 polish.
3. **6 category component files are over-modular.** Each is 3 fields or fewer. Recommended config-driven rendering from `CATEGORIES` array instead of separate files.
4. **Graceful DB degradation not worth the complexity.** Two code paths for a scenario that takes 30 seconds to fix (provisioning Neon). Recommended simple error page instead.
5. **Upsert underspecified.** No mention of transactions, null handling for cleared fields, or batch strategy for 10 dailyHabits rows.
6. **Collapsible defaults have a gap.** "All collapsed when data exists" doesn't account for partial completion. Recommended per-category completion check.
7. **No error handling UX for save failures.**
8. **Date rollover edge case.** User opens form at 11:50 PM, saves at 12:05 AM -- saves stale data to wrong date.

### Verdict
Thumbs sideways (leaning positive). Architecture is sound, build order is right, but auto-save decision needs to change and 3-4 other items need a few more sentences of specification.

### What I flagged as questions
- How is "X / 16 logged" counted? Does 0 count as logged? Does unchecked (false) count?
- Will the form be fast enough on mobile with animations + Server Action round-trips?

### Learnings for next time
- Phase-level plans need more scrutiny on UX interaction patterns than architecture. The architecture here is fine; the auto-save decision is where the real risk is.
- "Graceful degradation" sounds professional but often just means "two code paths to maintain." Challenge it every time for a solo-user app.
- Component count is a useful smell test. 15 files for 16 fields suggests over-modularization. The config-driven approach eliminates 6 files and makes future extension trivial.
- Date rollover is a recurring edge case in daily trackers. Flag it on every plan that involves "today" as a concept.
- The builder and designer have been responsive to prior reviews. Concerns that are specific and include concrete alternatives get adopted. Keep that pattern.
