import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getTodayQuote } from "@/lib/inspiration";
import {
  DashboardCheckin,
  DashboardCheckinSkeleton,
} from "./dashboard-checkin";

// Static shell — re-rendered hourly so the daily-rotating quote stays fresh.
// The dynamic check-in card streams in via Suspense.
export const revalidate = 3600;

export default function DashboardPage() {
  const quote = getTodayQuote();

  return (
    <div className="flex flex-col gap-8 pt-2">
      {/* Daily inspiration — rotates per day, stable within a day */}
      <section>
        <h2 className="font-body italic text-4xl md:text-5xl leading-tight text-on-surface">
          {quote.prefix}
          <span className="text-primary underline decoration-primary-container decoration-4 underline-offset-8">
            {quote.emphasis}
          </span>
          {quote.suffix}
        </h2>
        <p className="mt-3 font-headline text-sm font-semibold tracking-wide text-on-surface-variant">
          — {quote.author}
        </p>
      </section>

      <Suspense fallback={<DashboardCheckinSkeleton />}>
        <DashboardCheckin />
      </Suspense>

      <Card
        className="rounded-lg l-accent"
        style={{ ["--l-color" as string]: "var(--color-secondary)" }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-secondary">
            <span className="material-symbols-outlined" aria-hidden>
              fitness_center
            </span>
            Recent workouts
          </CardTitle>
          <CardDescription>
            Lifting, climbing, and running sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="font-body italic text-on-surface-variant">
            Your first workout is the hardest one to log. Start here.
          </p>
        </CardContent>
      </Card>

      <Card
        className="rounded-lg l-accent"
        style={{ ["--l-color" as string]: "var(--color-tertiary)" }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-tertiary">
            <span className="material-symbols-outlined" aria-hidden>
              menu_book
            </span>
            Reading progress
          </CardTitle>
          <CardDescription>Books you are currently reading</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="font-body italic text-on-surface-variant">
            Pick up a book and start tracking your pages. Every chapter counts.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
