import { CheckinCard } from "@/components/dashboard/checkin-card";
import { getCheckinForDate } from "@/lib/db/queries";

function todayLocalDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Async server component that owns the dashboard's dynamic data fetch.
 * Wrapped in Suspense by the parent page so the rest of the dashboard can
 * be statically prerendered (and prefetched on Link hover) while this
 * component streams in.
 */
export async function DashboardCheckin() {
  const hasDb = Boolean(process.env.DATABASE_URL);
  let data = null;
  if (hasDb) {
    try {
      data = await getCheckinForDate(todayLocalDate());
    } catch (err) {
      console.error("[DashboardCheckin] getCheckinForDate failed", err);
    }
  }

  return <CheckinCard data={data} />;
}

/**
 * Lightweight skeleton matching the CheckinCard footprint so the layout
 * doesn't shift when the real component streams in.
 */
export function DashboardCheckinSkeleton() {
  return (
    <div
      className="rounded-lg l-accent bg-surface-container-lowest shadow-sunset-xs p-6 space-y-4 animate-pulse"
      style={{ ["--l-color" as string]: "var(--color-primary)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 min-w-0 flex-1">
          <div className="h-5 w-1/2 rounded-md bg-surface-container-high" />
          <div className="h-3 w-3/4 rounded-md bg-surface-container" />
        </div>
        <div className="h-3 w-10 rounded-md bg-surface-container-high" />
      </div>
      <div className="h-2 w-full rounded-full bg-surface-container-highest" />
      <div className="flex flex-wrap gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-5 w-12 rounded-full bg-surface-container" />
        ))}
      </div>
    </div>
  );
}
