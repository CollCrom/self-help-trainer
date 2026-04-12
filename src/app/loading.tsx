/**
 * Global loading skeleton — Next.js renders this inside the layout's Suspense
 * boundary while a server component is awaiting data on navigation. Keeps
 * something on screen during the DB roundtrip on `/` and `/log`.
 *
 * Intentionally minimal so it doesn't fight the page transition animation.
 */
export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pt-2 animate-pulse">
      {/* Hero quote placeholder */}
      <div className="space-y-3">
        <div className="h-8 w-3/4 rounded-md bg-surface-container-high" />
        <div className="h-8 w-2/3 rounded-md bg-surface-container-high" />
        <div className="mt-3 h-3 w-24 rounded-md bg-surface-container" />
      </div>

      {/* Card placeholders */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-lg border-l-4 border-l-surface-container-high bg-surface-container-lowest p-6 shadow-sunset-xs space-y-3"
        >
          <div className="h-5 w-1/2 rounded-md bg-surface-container-high" />
          <div className="h-3 w-3/4 rounded-md bg-surface-container" />
          <div className="h-3 w-1/2 rounded-md bg-surface-container" />
        </div>
      ))}
    </div>
  );
}
