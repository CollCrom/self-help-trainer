"use client";

import { motion } from "framer-motion";

interface HabitToggleProps {
  label: string;
  sublabel?: string;
  value: boolean;
  onChange: (next: boolean) => void;
}

/**
 * Variant A — boolean toggle habit card.
 *
 * Inactive: neutral bg-surface-container circle + on-surface-variant check_circle.
 * Active:   green sunset gradient, white filled done_all icon, shadow-secondary/20.
 *
 * Spring pop (1 → 1.15 → 1) fires only on the inactive → active transition,
 * gated by animate={value ? "on" : "off"} and a keyed variant.
 */
export function HabitToggle({
  label,
  sublabel,
  value,
  onChange,
}: HabitToggleProps) {
  return (
    <div
      className="bg-surface-container-lowest p-6 rounded-lg shadow-sunset-xs l-accent"
      style={{ ["--l-color" as string]: "var(--card-accent)" }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h4 className="font-body text-xl font-medium text-on-surface leading-snug">
            {label}
          </h4>
          {sublabel ? (
            <p className="mt-1 font-headline text-xs text-on-surface-variant">
              {sublabel}
            </p>
          ) : null}
        </div>
        <motion.button
          type="button"
          aria-pressed={value}
          aria-label={`Toggle ${label}`}
          onClick={() => onChange(!value)}
          animate={value ? "on" : "off"}
          variants={{
            on: { scale: [1, 1.15, 1] },
            off: { scale: 1 },
          }}
          transition={{
            duration: 0.3,
            times: [0, 0.6, 1],
            ease: "easeOut",
          }}
          className={
            value
              ? "flex h-12 w-12 flex-none items-center justify-center rounded-full bg-gradient-to-br from-secondary to-secondary-container text-white shadow-lg shadow-secondary/30 active:scale-95 transition-colors"
              : "flex h-12 w-12 flex-none items-center justify-center rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high active:scale-95 transition-colors"
          }
        >
          <span
            className="material-symbols-outlined"
            style={value ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden
          >
            {value ? "done_all" : "check_circle"}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
