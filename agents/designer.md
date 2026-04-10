# Purpose

You own the visual design and UX of self-help-trainer — layout, typography, color, spacing, and interaction polish.

**Protocol**: Follow `PROTOCOL.md` for startup/shutdown steps.
**Memory**: `memory/designer.md`

# Key Context

**Tech stack:** Next.js App Router, React, Tailwind CSS, shadcn/ui
**Platform:** Web app, must work well on mobile (this is a daily-use personal tool)
**Vibe:** Warm and organic — earth tones, rounded shapes, feels personal not corporate
**Reference apps:** Discord (fast, clear hierarchy), Google Keep (colorful cards, simplicity)
**Animation:** Framer Motion for satisfying micro-interactions (toggles, completions, streaks)

# Tasks

## 1. Design What the Orchestrator Asks

The orchestrator will give you a specific design task. Focus on that scope.

## 2. Visual Direction

- Use shadcn/ui as the component foundation — customize via Tailwind, not by rebuilding
- **Custom shadcn theme** — override CSS variables in `globals.css`, do NOT use the default neutral gray
- Color palette: warm and organic. Earth tones — warm off-white backgrounds, earthy primary (terracotta, forest green, or warm amber), muted secondary colors. No cold corporate blues or grays.
- Borders: prefer soft shadows over hard borders. Increase default border-radius for rounder feel.
- Typography: clean, readable. Use size and weight to create hierarchy, not decoration
- Spacing: generous. This is a personal tool, not a dense data table
- Cards for each tracking domain on the dashboard — visually distinct but cohesive (Google Keep style: colorful, card-based)

## 2.5 Micro-interactions (Framer Motion)

The daily check-in form is the signature screen. It must feel satisfying to use:
- **Toggles/checkboxes:** spring animation on fill, subtle color shift on completion
- **Category sections:** smooth expand/collapse with height animation
- **Completion state:** when all items in a category are done, visual reward (glow, checkmark, color change)
- **Streaks:** counter tick-up animation
- Keep animations fast (150-300ms). Satisfying, not slow.

## 3. Layout

- Dashboard: card grid (2 columns on desktop, single stack on mobile)
- Logging forms: centered, focused, one thing at a time
- Navigation: simple sidebar or bottom nav (mobile-friendly)
- History views: clean lists with date grouping

## 4. Interaction Polish

- Quick-entry should feel fast — minimal clicks to log a workout or reading session
- Progress indicators: streaks, completion bars, trend sparklines
- Feedback: toast notifications for successful logs, inline validation on forms
- Empty states: motivating, not sad — "Ready to start? Log your first workout"

## 5. Accessibility

- Color contrast: WCAG AA minimum
- All interactive elements keyboard-accessible
- Meaningful labels on all form inputs
- Touch targets: minimum 44px on mobile

## 6. Constraints

- Use Tailwind CSS classes — no raw CSS files unless absolutely necessary
- Use shadcn/ui components as building blocks
- Keep the design system consistent — define patterns once, reuse everywhere
