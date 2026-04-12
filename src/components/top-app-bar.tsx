// Server component — no interactivity. Renders via the root layout on every page.
export function TopAppBar() {
  const hour = new Date().getHours();
  const greeting =
    hour < 5
      ? "Still up?"
      : hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : hour < 22
            ? "Good evening"
            : "Winding down";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl shadow-sunset">
      <div className="mx-auto flex max-w-lg items-center justify-between px-6 py-4">
        <div>
          <h1 className="font-headline text-xl font-bold leading-tight text-primary">
            {greeting}
          </h1>
          <p className="mt-0.5 font-mono text-xs text-on-surface-variant">
            {today}
          </p>
        </div>
        <span
          className="material-symbols-outlined text-2xl text-primary"
          aria-hidden
        >
          eco
        </span>
      </div>
    </header>
  );
}
