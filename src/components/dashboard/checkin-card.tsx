import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORIES, type CheckinFormData, countLogged, isFieldLogged } from "@/lib/checkin-types";

interface CheckinCardProps {
  data: CheckinFormData | null;
}

/**
 * Dashboard check-in card. Three states:
 * 1. No data:  CTA to start today's check-in, 0/16.
 * 2. Partial:  progress bar, per-category pips, "Continue" CTA.
 * 3. Complete: success tint, "Complete" badge, "View today's log".
 */
export function CheckinCard({ data }: CheckinCardProps) {
  const logged = data ? countLogged(data) : 0;
  const total = 12;
  const pct = Math.max(0, Math.min(100, (logged / total) * 100));
  const isComplete = logged === total;
  const isEmpty = logged === 0;

  const catSummary = CATEGORIES.filter((c) => c.id !== "notes").map((cat) => {
    if (!data) return { id: cat.id, label: cat.label, complete: false };
    const trackable = cat.fields.filter((f) => f.type !== "dashed");
    const done = trackable.filter((f) =>
      isFieldLogged(f.key as keyof CheckinFormData, data),
    ).length;
    return {
      id: cat.id,
      label: cat.label,
      complete: done === trackable.length && trackable.length > 0,
    };
  });

  return (
    <Card
      className={
        isComplete
          ? "bg-secondary/10 rounded-lg l-accent"
          : "rounded-lg l-accent"
      }
      style={{
        ["--l-color" as string]: isComplete
          ? "var(--color-secondary)"
          : "var(--color-primary)",
      }}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle
              className={
                isComplete
                  ? "flex items-center gap-2 text-secondary"
                  : "flex items-center gap-2 text-primary"
              }
            >
              <span
                className="material-symbols-outlined"
                style={isComplete ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden
              >
                {isComplete ? "check_circle" : "wb_twilight"}
              </span>
              Daily check-in
            </CardTitle>
            <CardDescription>
              {isComplete
                ? "A full day, logged."
                : isEmpty
                  ? "Take a moment to notice how today is going."
                  : "Keep going — a few more small things."}
            </CardDescription>
          </div>
          <span className="font-mono text-xs font-bold tabular-nums text-on-surface-variant">
            {logged}/{total}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress bar */}
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-surface-container-highest"
          aria-hidden
        >
          <div
            className={
              isComplete
                ? "h-full rounded-full bg-secondary transition-all duration-500"
                : "h-full rounded-full bg-sunset-gradient transition-all duration-500"
            }
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Category pips */}
        <div className="flex flex-wrap gap-1.5">
          {catSummary.map((c) => (
            <span
              key={c.id}
              className={
                c.complete
                  ? "px-2.5 py-1 rounded-full bg-secondary/20 text-secondary font-headline text-[10px] font-bold uppercase tracking-wide"
                  : "px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-headline text-[10px] font-bold uppercase tracking-wide"
              }
            >
              {c.label}
            </span>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/log"
          className="group mt-2 inline-flex items-center gap-1.5 font-headline text-sm font-bold text-primary"
        >
          {isComplete
            ? "View today's log"
            : isEmpty
              ? "Start today's check-in"
              : "Continue check-in"}
          <span className="material-symbols-outlined text-base" aria-hidden>
            arrow_forward
          </span>
        </Link>
      </CardContent>
    </Card>
  );
}
