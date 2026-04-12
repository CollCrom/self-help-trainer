import { CheckinForm } from "./checkin-form";
import { getCheckinForDate } from "@/lib/db/queries";
import { getTodayQuote } from "@/lib/inspiration";

export const dynamic = "force-dynamic";

function todayLocalDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default async function LogPage() {
  // Hard stop if DB isn't configured — no graceful degradation.
  if (!process.env.DATABASE_URL) {
    const quote = getTodayQuote();
    return (
      <div className="flex flex-col gap-8">
        <header className="mb-2">
          <h1 className="font-body italic text-4xl md:text-5xl leading-tight text-on-surface">
            {quote.prefix}
            <span className="text-primary underline decoration-primary-container decoration-4 underline-offset-8">
              {quote.emphasis}
            </span>
            {quote.suffix}
          </h1>
          <p className="mt-3 font-headline text-sm font-semibold tracking-wide text-on-surface-variant">
            — {quote.author}
          </p>
        </header>
        <div className="bg-surface-container-lowest p-6 rounded-lg shadow-sunset-xs border border-outline-variant/20">
          <div className="flex items-start gap-3">
            <span
              className="material-symbols-outlined text-primary text-2xl"
              aria-hidden
            >
              database
            </span>
            <div>
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Database not configured
              </h2>
              <p className="mt-2 font-body text-on-surface-variant">
                Set <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-surface-container">DATABASE_URL</code>{" "}
                in your <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-surface-container">.env.local</code>{" "}
                file. See{" "}
                <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-surface-container">
                  .env.local.example
                </code>{" "}
                for the expected format.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const date = todayLocalDate();
  let initialData = null;
  try {
    initialData = await getCheckinForDate(date);
  } catch (err) {
    console.error("[LogPage] getCheckinForDate failed", err);
    // Fall through with null — form will render fresh and user can try to save.
  }

  return <CheckinForm date={date} initialData={initialData} />;
}
