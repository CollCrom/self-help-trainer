# Designer Memory

## Session 1 (2026-04-10)

### Current State
- Phase 1 foundation is built: Next.js + Tailwind + shadcn/ui with warm oklch theme
- 4 placeholder pages: dashboard, log, workouts, reading
- Bottom nav with 4 tabs, Lucide icons
- Fonts loaded: Lora (serif headings), Outfit (sans body), Geist Mono (numbers)
- Theme uses oklch color space throughout. Terracotta primary (hue 40), sage accent (hue 145), warm sand secondary (hue 80)
- Border radius increased to 0.875rem base

### Key Design Issues Found (posted to FORUM.md)
1. Card-to-background contrast is too low (0.01 lightness difference) -- cards don't float
2. Cards rely on near-invisible `ring-1 ring-foreground/10` -- needs shadow-sm or stronger ring
3. No color variation between dashboard cards -- all same bg-card. Needs per-domain tints (terracotta, sage, amber)
4. Missing --success semantic color for completions/streaks
5. CardTitle font-medium is too light for Lora -- needs font-semibold
6. Page titles should be text-3xl not text-2xl to show Lora character
7. Log page field rows are below 44px touch target (py-2 gives ~36px)
8. Bottom nav active state too subtle -- needs bg-primary/10 pill
9. Default button h-8 (32px) is below 44px minimum -- override to h-10
10. Separator between cards on log page should be removed
11. No heading weight hierarchy established yet

### Design Direction Established
- Google Keep inspiration: color-coded cards, content-forward, minimal chrome
- Typography hierarchy: h1 text-3xl bold, card titles text-lg semibold, section labels text-sm semibold uppercase, body text-sm normal, data font-mono tabular-nums
- Dates/numbers should use font-mono (Geist Mono) throughout
- Daily check-in card should be visually promoted (larger, more prominent than others)
- Bottom nav needs active pill, larger touch targets, press feedback (active:scale-95)

### What I Wish I'd Known
- The shadcn base-nova style uses @base-ui/react primitives (not radix) -- different from older shadcn versions
- Tailwind v4 with @theme inline block -- CSS variables mapped via --color-X: var(--X) pattern
- Card component already has font-heading on CardTitle -- good foundation to build on
- The oklch values need to be tested on actual phone screens in daylight; monitor colors are misleading

### Next Session TODO
- Implement the 8 priority changes from the forum review (if builder hasn't already)
- Design the Phase 2 daily check-in form interaction -- this is the make-or-break UX moment
- Define Framer Motion animation specs: toggle springs, expand/collapse, completion rewards
- Consider defining CSS custom properties for per-domain card colors (--card-checkin, --card-workout, --card-reading)
- Test color contrast ratios for WCAG AA compliance -- terracotta primary on parchment background needs verification
