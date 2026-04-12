import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ReadingPage() {
  return (
    <div className="flex flex-col gap-8 pt-2">
      <header>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface">
          Reading
        </h1>
        <p className="mt-2 font-body italic text-lg text-on-surface-variant">
          A few pages a day adds up.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <Card
          className="rounded-lg l-accent"
          style={{ ["--l-color" as string]: "var(--color-tertiary)" }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-tertiary">
              <span className="material-symbols-outlined" aria-hidden>
                auto_stories
              </span>
              Currently reading
            </CardTitle>
            <CardDescription>Books in progress</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-body italic text-on-surface-variant">
              What are you reading? Add a book and start tracking your pages.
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
                bookmark_added
              </span>
              Completed
            </CardTitle>
            <CardDescription>Books you have finished</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-body italic text-on-surface-variant">
              Finished books will show up here. Every book finished is a win.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
