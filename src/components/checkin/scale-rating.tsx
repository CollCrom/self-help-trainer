"use client";

interface ScaleRatingProps {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  min?: number;
  max?: number;
}

/**
 * 1–5 tappable circles. Tap the active one to clear.
 * Uses the Variant A card shell (bg-surface-container-lowest).
 */
export function ScaleRating({
  label,
  value,
  onChange,
  min = 1,
  max = 5,
}: ScaleRatingProps) {
  const scale = Array.from({ length: max - min + 1 }, (_, i) => i + min);

  return (
    <div
      className="bg-surface-container-lowest p-6 rounded-lg shadow-sunset-xs l-accent"
      style={{ ["--l-color" as string]: "var(--card-accent)" }}
    >
      <h4 className="font-body text-xl font-medium text-on-surface leading-snug">
        {label}
      </h4>
      <div className="mt-4 flex items-center justify-between gap-2">
        {scale.map((n) => {
          const active = value === n;
          return (
            <button
              key={n}
              type="button"
              aria-label={`${label} ${n} of ${max}`}
              aria-pressed={active}
              onClick={() => onChange(active ? null : n)}
              className={
                active
                  ? "flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-sm shadow-md shadow-primary/30 active:scale-95 transition-all"
                  : "flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-headline font-bold text-sm hover:bg-surface-container-high active:scale-95 transition-all"
              }
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
