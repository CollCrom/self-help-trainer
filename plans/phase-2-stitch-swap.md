# Phase 2 Change Plan: Stitch Theme Swap + Daily Check-in Form

Companion to `phase-2-daily-checkin.md`. Two passes in one builder spawn:
1. **Pass 1** — replace Phase 1 theme tokens with the Stitch "Tactile Journal" tokens (lifted directly from Stitch's rendered HTML, not hand-converted).
2. **Pass 2** — build the daily check-in form per `phase-2-daily-checkin.md`, against the new tokens and the actual Stitch screen markup.

## Source of truth

- **Stitch project:** `6269064992479222278` ("Habit Tracker")
- **Design system:** "The Tactile Journal" / "Paper & Petals" asset
- **Reference HTML (already downloaded):**
  - `/tmp/stitch-todays-habits.html` — primary Phase 2 reference. Category sections + habit cards with toggles. Mirror this pattern for the daily check-in form.
  - `/tmp/stitch-log-activity.html` — secondary reference. Use only for: save button (sunset gradient pill), bottom nav redesign, input/textarea styling, page header pattern. The activity-type grid + intensity slider belong to Phase 3 (workouts), not Phase 2.
- The builder should `head -90` each file to grab the embedded Tailwind config + style block, then study the body markup for class patterns.
- Later phase screens (do not build now): `Weekly Reflections`, `Habit Story`.

## Critical correction from earlier draft

**Font assignments are reversed from my first plan.** Stitch uses:
- **Newsreader (serif) as the body default** — every screen sets `font-body` on `<body>`. Italic serif is the editorial/journal voice.
- **Plus Jakarta Sans (rounded sans) only via `font-headline` class** — used on page headings, card titles, labels, button text.

Headings = sans, body = serif. This is the inverse of typical "serif headlines, sans body" patterns and is the whole point of the design's "Tactile Journal" character.

## Pass 1 — Theme swap

### Tailwind v4 token block — `src/app/globals.css`

Replace the existing `@theme inline` color block + `:root`/`.dark` color variables with the M3 token set lifted from Stitch's tailwind config. Tailwind v4 uses `@theme inline { --color-* }` for utility class generation, so the Stitch `colors: { primary: "#9a3f22" }` becomes `--color-primary: #9a3f22`.

```css
@theme inline {
  /* Fonts — Newsreader is body default, Plus Jakarta is headline */
  --font-sans: var(--font-newsreader), Georgia, serif;
  --font-headline: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  --font-body: var(--font-newsreader), Georgia, serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  /* M3 colors — lifted verbatim from Stitch screen tailwind config */
  --color-background: #fcf6ed;
  --color-foreground: #312e29;
  --color-surface: #fcf6ed;
  --color-surface-bright: #fcf6ed;
  --color-surface-dim: #dad4c8;
  --color-surface-container-lowest: #ffffff;
  --color-surface-container-low: #f6f0e6;
  --color-surface-container: #ede7dd;
  --color-surface-container-high: #e8e2d7;
  --color-surface-container-highest: #e2dcd1;
  --color-surface-variant: #e2dcd1;
  --color-surface-tint: #9a3f22;

  --color-on-background: #312e29;
  --color-on-surface: #312e29;
  --color-on-surface-variant: #5e5b54;

  --color-primary: #9a3f22;
  --color-primary-container: #fe8b69;
  --color-primary-fixed: #fe8b69;
  --color-primary-fixed-dim: #ee7f5d;
  --color-primary-dim: #8a3418;
  --color-on-primary: #ffefeb;
  --color-on-primary-container: #571400;
  --color-on-primary-fixed: #270500;
  --color-on-primary-fixed-variant: #661a01;

  --color-secondary: #006b1b;
  --color-secondary-container: #91f78e;
  --color-secondary-fixed: #91f78e;
  --color-secondary-fixed-dim: #83e881;
  --color-secondary-dim: #005d16;
  --color-on-secondary: #d1ffc8;
  --color-on-secondary-container: #005e17;
  --color-on-secondary-fixed: #00480f;
  --color-on-secondary-fixed-variant: #00691a;

  --color-tertiary: #7e4e57;
  --color-tertiary-container: #fdbec9;
  --color-tertiary-fixed: #fdbec9;
  --color-tertiary-fixed-dim: #eeb1bc;
  --color-tertiary-dim: #70424c;
  --color-on-tertiary: #ffeff0;
  --color-on-tertiary-container: #653942;
  --color-on-tertiary-fixed: #4e262f;
  --color-on-tertiary-fixed-variant: #6f414b;

  --color-error: #b31b25;
  --color-error-container: #fb5151;
  --color-error-dim: #9f0519;
  --color-on-error: #ffefee;
  --color-on-error-container: #570008;

  --color-outline: #7a766f;
  --color-outline-variant: #b1ada5;

  --color-inverse-surface: #100e09;
  --color-inverse-on-surface: #a19c95;
  --color-inverse-primary: #fe8b69;

  /* Compatibility aliases for tokens that need to keep working with shadcn-style names.
     IMPORTANT: these are duplicated hex literals, NOT var() refs. Tailwind v4 cannot reliably
     resolve nested var() refs inside @theme inline at utility-generation time, which would
     break opacity modifiers like `bg-card/50`. Duplicating hex is annoying but correct.
     New code should prefer the M3 names (`bg-surface-container-lowest`, etc.) — these aliases
     exist only so existing shadcn primitives don't break in Pass 1. */
  --color-card: #ffffff;
  --color-card-foreground: #312e29;
  --color-popover: #ffffff;
  --color-popover-foreground: #312e29;
  --color-muted: #ede7dd;
  --color-muted-foreground: #5e5b54;
  --color-accent: #fe8b69;
  --color-accent-foreground: #571400;
  --color-destructive: #b31b25;
  --color-border: #b1ada5;
  --color-input: #e8e2d7;
  --color-ring: #9a3f22;
  --color-success: #006b1b;
  --color-success-foreground: #d1ffc8;

  /* Per-domain card tints (re-derived from new palette).
     Hand-picked instead of color-mix() — same Tailwind v4 risk as the compatibility aliases:
     color-mix() inside @theme inline may not resolve to a literal value the utility generator
     can use for opacity modifiers. These hex values were eyeballed in oklch space to match
     ~20% overlay of primary-container / secondary / tertiary on white. */
  --color-card-checkin: #fde6dc;   /* warm peach overlay on white */
  --color-card-workout: #e0f0d9;   /* sage overlay on white */
  --color-card-reading: #f4e0e3;   /* mauve overlay on white */

  /* Per-CATEGORY accent colors for the daily check-in form.
     Stitch hard-codes one-off hex per category (Mind=primary, Body=#e67e22, Spirit=#9b59b6).
     We extend that pattern to our 6 daily-check-in categories. These are NOT in the M3 palette
     and intentionally so — they give each category a distinct identity in the form headers.
     Used as text color on the category title + accent on the section background. */
  --color-category-sleep: #6c5ce7;       /* lavender — calm, restful */
  --color-category-mental: #9a3f22;      /* terracotta primary — focus / clarity */
  --color-category-diet: #2d8659;        /* deep leaf green — nourishment (NOT the M3 secondary; warmer) */
  --color-category-career: #c08a2e;      /* warm gold — discipline */
  --color-category-general: #5e5b54;     /* on-surface-variant — neutral / catch-all */
  --color-category-water: #2f86c0;       /* deep cerulean — hydration */

  /* Radius — Stitch uses unusually round defaults. Only the 4 tiers Stitch defines. */
  --radius: 1rem;
  --radius-sm: 0.5rem;
  --radius-md: 1rem;
  --radius-lg: 2rem;
  --radius-xl: 3rem;
  --radius-full: 9999px;
}
```

Notes:
- **Drop the old hand-rolled oklch values entirely.** Source of truth is now Stitch's exported tailwind config. Re-running `head -90 /tmp/stitch-todays-habits.html` re-derives this block any time the design system is updated.
- **`color-mix` for domain tints** auto-tracks the palette. If `--color-primary-container` changes, all checkin tints recolor.
- **Tailwind class names change.** `bg-card` still works via the compatibility shim, but new code should prefer the M3 names directly: `bg-surface-container-lowest`, `text-on-surface-variant`, `border-outline-variant`. The Stitch markup uses M3 names — do not translate them back to shadcn names.
- **`.dark` block:** keep wired up but defer real dark-mode tuning. Set values to a warm dark variant; do not invest until light mode is locked.
- **Body styles in `@layer base`**: change `body { @apply bg-surface text-on-surface; }`. Add `body { font-family: var(--font-body); }` so Newsreader is the default.
- **Remove the old `--card-checkin`, `--card-workout`, `--card-reading` definitions from both `:root` and `.dark` blocks** (lines 72–74 and 138–140 of current `globals.css`). They're replaced by the values inside the new `@theme inline` block.
- **Remove the old `--font-outfit`, `--font-lora` references** (the `next/font` imports they back are also removed in `layout.tsx`).

### Custom utilities — `src/app/globals.css`

Add these after the `@theme` block. They are referenced by Stitch markup and not generated by Tailwind:

```css
@utility font-headline {
  font-family: var(--font-headline);
}

@utility font-body {
  font-family: var(--font-body);
}

@utility bg-sunset-gradient {
  /* 45deg matches both the design system MD and the inline CSS in /tmp/stitch-log-activity.html.
     The bottom-nav active state and FAB use bg-gradient-to-br (≈135deg) inline — Stitch is
     internally inconsistent. We standardize on 45deg for the named utility. */
  background-image: linear-gradient(45deg, var(--color-primary), var(--color-primary-container));
}

@utility glass-nav {
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

/* Three opacities lifted from Stitch usage:
   - shadow-sunset:    headers, save buttons, top app bar (0.06, the strongest)
   - shadow-sunset-sm: floating cards, modals (0.04, mid)
   - shadow-sunset-xs: habit cards inside category sections (0.03, the lightest) */
@utility shadow-sunset {
  box-shadow: 0px 12px 32px rgba(49, 46, 41, 0.06);
}

@utility shadow-sunset-sm {
  box-shadow: 0px 8px 24px rgba(49, 46, 41, 0.04);
}

@utility shadow-sunset-xs {
  box-shadow: 0px 12px 32px rgba(49, 46, 41, 0.03);
}
```

(If Tailwind v4's `@utility` directive doesn't accept this syntax in our setup, fall back to defining them as plain CSS classes in `@layer components`. Verify with `npm run dev` after editing.)

### `src/app/layout.tsx`

- Replace `Outfit` and `Lora` `next/font/google` imports with `Plus_Jakarta_Sans` and `Newsreader`.
  - For Newsreader, include the italic axis: `style: ["normal", "italic"]`. The design uses italic serif heavily (hero quotes, empty-state prompts, "Quick Thought" textarea).
- Keep `Geist_Mono` (still used for numbers/data).
- New CSS variables: `--font-jakarta`, `--font-newsreader`, `--font-geist-mono`.
- Update `<html className>` to apply the new font variable classes.
- Update `<body>` className: `bg-surface text-on-surface font-body min-h-full selection:bg-primary-container selection:text-on-primary-container`.
- **Add Material Symbols icon font in `<head>`.** `next/font/google` does not handle Material Symbols cleanly (it's a variable icon font with the `FILL`/`wght`/`GRAD`/`opsz` axes). Use a plain `<link>` tag and accept the small extra request:
  ```tsx
  <head>
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&display=swap"
    />
  </head>
  ```
  Also add the global default style for the icon class so the variation axes resolve correctly:
  ```css
  /* in globals.css, after @theme block */
  .material-symbols-outlined {
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  }
  ```
  When an icon needs to be filled (active toggle, FAB), apply inline `style={{ fontVariationSettings: "'FILL' 1" }}` per Stitch's pattern.
- **Render `<TopAppBar />` above `<main>`** (see new section below). Update `<main>` padding from `pt-6` to `pt-4` since the sticky header replaces top breathing room.

### `src/components/top-app-bar.tsx` (new)

Stitch screens all have a sticky top header with a personalized greeting. Adopting that for our app:

```tsx
// Server component — no interactivity needed for v1
export function TopAppBar() {
  const hour = new Date().getHours()
  const greeting =
    hour < 5  ? "Still up?"
    : hour < 12 ? "Good morning"
    : hour < 17 ? "Good afternoon"
    : hour < 22 ? "Good evening"
    : "Winding down"
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl shadow-[0px_12px_32px_rgba(49,46,41,0.06)]">
      <div className="mx-auto max-w-lg px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-headline font-bold text-xl text-primary leading-tight">
            {greeting}
          </h1>
          <p className="font-mono text-xs text-on-surface-variant mt-0.5">
            {today}
          </p>
        </div>
        <span className="material-symbols-outlined text-primary text-2xl" aria-hidden>
          eco
        </span>
      </div>
    </header>
  )
}
```

Notes:
- Single-user app, no auth, no avatar — replace Stitch's avatar+name with a time-based greeting + today's date.
- The right-side icon is decorative (`eco` leaf, matching Stitch's design language). Could later become a settings/profile entry; for v1 it's static.
- `z-40` (not z-50) so the bottom nav (z-50) wins overlap conflicts.
- Sticky header consumes ~76px of vertical space — verify it doesn't crowd content on small screens. If it does, drop the date row or reduce `py-4` → `py-3`.
- This component renders on **all** pages via the root layout. Phase 2 doesn't add per-page header variants.
- **Re-renders are fine to be SSR-static for now.** If "good morning" being stale on a tab left open across a day becomes a real issue, convert to a client component reading `new Date()` on mount.

### `src/components/ui/card.tsx`

The Stitch habit card pattern is: `bg-surface-container-lowest p-6 rounded-lg shadow-[0px_12px_32px_rgba(49,46,41,0.03)] border border-outline-variant/10`. That's `shadow-sunset-xs` in our new tokens.

- Drop `ring-1 ring-border/60` and the existing `shadow-sm`.
- Replace with `shadow-sunset-xs` (matches Stitch's habit card opacity exactly).
- Add `border border-outline-variant/10` — this is the "ghost border" rule (15% opacity max; Stitch uses 10% on habit cards).
- Bump `rounded-2xl` → `rounded-lg` (which is now `2rem` in the new scale, rounder than before).
- Replace `bg-card` with `bg-surface-container-lowest` directly. The compat alias works for opacity-modifier-free usage, but the M3 name is the source of truth and matches Stitch markup.
- **Rename `font-heading` → `font-headline` in `CardTitle`** (line 41 of current `card.tsx`). The old `--font-heading` token is gone; the new utility is `font-headline`. Same rename anywhere else `font-heading` is used.

### `src/components/bottom-nav.tsx`

Look at `/tmp/stitch-log-activity.html` lines 190–208 for the Stitch nav pattern: `rounded-t-[2rem]`, glassmorphism via `backdrop-blur-2xl`, active item is a circular sunset-gradient pill with Material Symbols icon.

Minimum changes for Pass 1:
- **Swap Lucide icons → Material Symbols** (resolved decision: switch icon library). Replace each Lucide import with a `<span className="material-symbols-outlined">` element using the equivalent symbol name (`home` → dashboard, `notebook_pen` → log, `fitness_center` → workouts, `menu_book` → reading, etc.).
- Update active state background from `bg-primary/10` to `bg-sunset-gradient text-white rounded-full`.
- Re-color hover/inactive states using new tokens. Use `text-on-surface-variant` for inactive (not `text-on-surface/50` — the `/opacity` modifier risk applies here too).
- Bump nav root to `rounded-t-[2rem] backdrop-blur-2xl bg-surface/90`.

### Verification for Pass 1

- `npm run dev`, visit `/`, `/log`, `/workouts`, `/reading`
- Page background is warm cream (`#fcf6ed`), not the old parchment
- **Tailwind v4 port check: confirm `bg-surface-container-lowest`, `text-on-surface-variant`, `border-outline-variant`, `rounded-lg` (= 2rem), and `shadow-sunset` all generate as utility classes.** Open DevTools and inspect a card; if the class isn't applied, the `@theme inline` token didn't register and we need to debug Tailwind v4's M3-token mapping before going further.
- All four pages render without missing-class errors
- `npx tsc --noEmit` clean
- Body text is Newsreader serif; page titles are Plus Jakarta sans
- Sticky top app bar shows the time-based greeting + today's date and doesn't crowd the page content
- Bottom nav active state is a sunset-gradient pill, not a flat tinted background
- Domain card tints on the dashboard are visibly distinct (checkin warm peach, workout green tinge, reading mauve tinge)
- Material Symbols icons render (font loaded from Google Fonts CDN; `eco`, `psychology`, `check_circle` should appear, not boxes)

## Pass 2 — Daily check-in form (Phase 2)

Scope, file list, animation budget, data layer, and verification rules from `plans/phase-2-daily-checkin.md` are unchanged. What this section adds is the **visual execution rules** lifted from the Stitch markup.

### Reference markup from `Today's Habits`

The Stitch screen renders categories as:

```html
<!-- Category header -->
<div class="flex items-center justify-between group">
  <h3 class="font-headline font-extrabold text-2xl tracking-tight text-primary flex items-center gap-2">
    <span class="material-symbols-outlined">psychology</span>
    Mind
  </h3>
  <button class="p-2 rounded-full hover:bg-surface-container transition-colors">
    <span class="material-symbols-outlined text-on-surface-variant">expand_more</span>
  </button>
</div>

<!-- Habit item card -->
<div class="bg-surface-container-lowest p-6 rounded-lg shadow-[0px_12px_32px_rgba(49,46,41,0.03)] border border-outline-variant/10">
  <div class="flex justify-between items-start mb-4">
    <div>
      <h4 class="font-body text-xl font-medium text-on-surface">Morning Meditation</h4>
      <p class="font-headline text-xs text-on-surface-variant mt-1">10 Minutes • Calm</p>
    </div>
    <button class="w-12 h-12 rounded-full bg-surface-container ...">[toggle]</button>
  </div>
</div>
```

Mirror these for our category sections + habit toggles. Note:
- **Habit name uses `font-body` (Newsreader serif)** — gives each habit a journal-entry character
- **Subtitle/metadata uses `font-headline text-xs`** — small Plus Jakarta caption
- **Toggle is a 48×48 circular button** (`w-12 h-12 rounded-full`), not a switch
- **Category title color** uses the per-category accent (`text-[var(--color-category-mental)]`, etc.) — see the category accent color tokens added to `globals.css`. Category icons use the same color.

### Habit visual variants (3 patterns, picked per field type)

The Stitch screen has THREE distinct habit-card visuals in `Today's Habits`. Phase 2 needs all three. Pick the variant per field in `CATEGORIES` config:

**Variant A — Toggle (default for boolean habits)**

Used for: `meditation`, `vitamins`, `cold_plunge`, `stretched`, `read_today`, `brushed_teeth`, etc. Anything boolean.

```html
<div class="bg-surface-container-lowest p-6 rounded-lg shadow-sunset-sm border border-outline-variant/10">
  <div class="flex justify-between items-start">
    <div>
      <h4 class="font-body text-xl font-medium text-on-surface">Morning Meditation</h4>
      <p class="font-headline text-xs text-on-surface-variant mt-1">10 minute session</p>
    </div>
    <!-- Inactive state -->
    <button class="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant transition-all hover:scale-105 active:scale-95">
      <span class="material-symbols-outlined">check_circle</span>
    </button>
    <!-- Active state — colored gradient + colored shadow + filled icon -->
    <button class="w-12 h-12 rounded-full bg-gradient-to-br from-secondary to-secondary-container flex items-center justify-center text-white shadow-lg shadow-secondary/20 transition-all hover:scale-105 active:scale-95">
      <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">done_all</span>
    </button>
  </div>
</div>
```

The active-state styling is the "satisfying" detail: green gradient + green-tinted `shadow-secondary/20` + filled icon via `FILL 1`. Animate the spring pop on the transition.

**Variant B — Progress (numeric with goal)**

Used for: `water_amount` (goal: 64oz), `sleep_hours` (goal: 8h), `meditation_minutes` (when meditation toggle is on), `deep_work_hours` (goal: 4h). Anything numeric with a target.

The card sits one tier higher (`bg-surface-container`, no border) and has an embedded progress bar. Stitch shows a `+` button next to the title (where the toggle would be in Variant A); we replace that with a borderless inline numeric input so the user types directly:

```html
<div class="bg-surface-container p-6 rounded-lg shadow-sunset-xs">
  <div class="flex justify-between items-start mb-4">
    <div>
      <h4 class="font-body text-xl font-medium text-on-surface">Water Intake</h4>
      <p class="font-headline text-xs text-on-surface-variant mt-1">Goal: 64 oz</p>
    </div>
    <!-- Inline numeric input replaces Stitch's `+` button -->
    <div class="flex items-baseline gap-1">
      <input
        type="number"
        inputmode="numeric"
        class="w-16 bg-transparent border-none font-mono text-2xl font-semibold text-on-surface text-right focus:outline-none focus:ring-2 focus:ring-primary-container rounded-md tabular-nums"
        placeholder="0"
      />
      <span class="font-headline text-sm text-on-surface-variant">oz</span>
    </div>
  </div>
  <div class="w-full bg-surface-container-highest h-2 rounded-full">
    <div class="bg-primary h-full rounded-full transition-all" style="width: 65%"></div>
  </div>
</div>
```

The inline input keeps the form to one tap-and-type per field, no popovers, no modals. The `+` button pattern from Stitch is for incremental "add a glass of water" UX; we're filling out the whole day in one sitting, so direct numeric entry is faster.

**Variant C — Dashed empty state (use for "Add a moment" / optional fields)**

Used for: `notes` field (free-text reflection on the day), or any category with no fields filled yet. Stitch shows this as a placeholder:

```html
<div class="bg-surface-container-lowest p-8 rounded-lg shadow-sunset-sm border-2 border-dashed border-outline-variant/30 flex flex-col items-center justify-center text-center gap-4">
  <span class="material-symbols-outlined text-4xl text-on-surface-variant">draw</span>
  <p class="font-body text-lg italic text-on-surface-variant">What's on your mind today?</p>
  <button class="px-6 py-2 rounded-full bg-surface-container text-on-surface font-headline font-bold text-sm">Add Note</button>
</div>
```

For Phase 2 the only true empty-state surface is the `notes` field. But if a category section is fully empty (no fields filled), the section header could collapse and a single Variant C card could prompt "Tap to log [category]".

### Variant assignment (Phase 2)

| Field | Type | Variant |
|---|---|---|
| `sleep_hours` | numeric (goal 8h) | B (progress) |
| `sleep_quality` | scale 1–5 | scale-rating primitive (existing plan) |
| `dreamed` | boolean | A (toggle) |
| `meditation` | boolean | A (toggle) |
| `meditation_minutes` | numeric (conditional, goal 10m) | B (progress, only when toggle on) |
| `mood` | scale 1–5 | scale-rating |
| `journaled` | boolean | A (toggle) |
| `water_amount` | numeric (goal 64oz) | B (progress) |
| `ate_clean` | boolean | A (toggle) |
| `no_sugar` | boolean | A (toggle) |
| `deep_work_hours` | numeric (goal 4h) | B (progress) |
| `applied_to_jobs` | boolean | A (toggle) |
| `learned_something` | boolean | A (toggle) |
| `read_today` | boolean | A (toggle) |
| `connected_with_someone` | boolean | A (toggle) |
| `outside` | boolean | A (toggle) |
| `notes` | text (optional) | C (dashed empty → text input on focus) |

(Field list above is illustrative — builder should reconcile with actual `CATEGORIES` config from `phase-2-daily-checkin.md`.)

### Reference markup from `Log Activity` (save button + textarea + nav)

```html
<!-- Sunset save button -->
<button class="group relative inline-flex items-center gap-3 px-12 py-5 bg-sunset-gradient text-white font-headline font-extrabold text-xl rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all duration-300">
  <span>Seal the entry</span>
  <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
  <div class="absolute -top-1 -right-1 w-4 h-4 bg-secondary-container rounded-full animate-pulse"></div>
</button>

<!-- Borderless textarea -->
<textarea class="w-full bg-surface-container-lowest border-none rounded-lg p-6 font-body text-xl italic text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary-container shadow-sunset"></textarea>
```

For Phase 2:
- **Save button** copy can stay literal ("Save Check-in") or get the Stitch flavor ("Seal today's entry"). User call. Default: keep literal.
- **Numeric inputs** in the form should follow the textarea pattern: `bg-surface-container-lowest border-none rounded-lg p-4 font-body text-lg focus:ring-2 focus:ring-primary-container`. No underlines (my earlier draft suggested an underline pattern — drop that, the screens use full-radius cards instead).
- **Scale-rating** primitive can either stay as the planned 5-circle row or adopt the Stitch range-slider styling from `/tmp/stitch-log-activity.html` lines 90–106. Default: keep 5-circle pattern (it's tappable, the slider isn't).

### Animation budget (unchanged, 3 animations)

1. Collapsible expand/collapse + chevron rotate, 250ms ease-out
2. Habit toggle scale spring, 1 → 1.15 → 1, stiffness ~500
3. Save success indicator, 300ms

### Data layer — unchanged from `phase-2-daily-checkin.md`

Transactional upsert, null handling on cleared fields, date rollover guard, error UX. No change.

## Resolved decisions (no longer questions)

- **Icon library** → switch to Material Symbols. Trade fidelity over bundle size; the `FILL 0..1` axis is genuinely used.
- **Sunset gradient on all CTAs** → yes. Brand signature.
- **Domain tints** → `color-mix` overlays. Fall back to hand-picked oklch only if rendering is muddy.
- **Newsreader as body default** → yes, follow Stitch. Habit names render in Newsreader, captions in Plus Jakarta.
- **Per-category accent colors** → hard-code six one-off hex values in `globals.css` (see token block above). Not added to the M3 palette.
- **Top app bar** → add now in Pass 1. Sticky header with time-based greeting + today's date + decorative `eco` icon. No avatar (no auth).
- **Sunset gradient angle** → 45° (not 135°). Matches design MD and inline CSS.

## Open questions to resolve during build

1. **Tailwind v4 M3-token utility generation.** The plan assumes `--color-surface-container-lowest` in `@theme inline` produces a `bg-surface-container-lowest` utility. Tailwind v4 should support this via the `--color-*` naming convention, but with multi-segment hyphenated names it's worth verifying on first dev-server boot. **Smoke test:** add `<div className="bg-surface-container-lowest p-4">test</div>` somewhere temporarily and check it gets the right background. If not, fall back to defining the colors in a `@layer utilities` block manually.
2. **Tailwind v4 opacity-modifier support on hex colors.** Stitch markup uses things like `bg-[#fcf6ed]/80` and `shadow-secondary/20`. Tailwind v4 should parse opacity modifiers on hex/named tokens, but verify on first run by inspecting a `bg-primary/20` element in DevTools. If broken, the workaround is `bg-primary opacity-20` or explicit rgba.
3. **`@utility` directive vs `@layer components`.** Tailwind v4's `@utility` is the preferred way to define `bg-sunset-gradient`, `glass-nav`, `shadow-sunset*`. If the build errors, fall back to plain CSS in `@layer components` — the utility classes still work, they just don't get the `hover:` / `dark:` variant magic.
4. **Active toggle state animation gating.** The spring pop should fire on the *transition* from inactive → active, not on every render. If using Framer Motion, gate the animation on a `key` prop change or use `AnimatePresence`. The 200ms scale 1 → 1.15 → 1 from `phase-2-daily-checkin.md` still applies.

## Out of scope (defer)

- Database provisioning — show error page if `DATABASE_URL` missing, do not block on Neon setup
- Dark mode polish
- `Weekly Reflections`, `Habit Story` screens
- Replacing button / input shadcn primitives wholesale — only touch the ones Phase 2 surfaces use
- A separate designer agent pass — the design system is concrete enough that the builder can apply it directly while building Pass 2
