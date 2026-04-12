import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const workoutTypes = [
  {
    name: "Lifting",
    icon: "fitness_center",
    description: "Barbell, dumbbell, and machine work",
    emptyText: "Ready to move some weight? Log your first lifting session.",
  },
  {
    name: "Climbing",
    icon: "landscape",
    description: "Bouldering, sport, and trad routes",
    emptyText: "The wall is waiting. Log your first climb.",
  },
  {
    name: "Running",
    icon: "directions_run",
    description: "Distance and duration tracking",
    emptyText: "Every mile starts with a single step. Log your first run.",
  },
];

export default function WorkoutsPage() {
  return (
    <div className="flex flex-col gap-8 pt-2">
      <header>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface">
          Workouts
        </h1>
        <p className="mt-2 font-body italic text-lg text-on-surface-variant">
          How did the body move today?
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {workoutTypes.map((type) => (
          <Card
            key={type.name}
            className="rounded-lg l-accent"
            style={{ ["--l-color" as string]: "var(--color-secondary)" }}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-secondary">
                <span className="material-symbols-outlined" aria-hidden>
                  {type.icon}
                </span>
                {type.name}
              </CardTitle>
              <CardDescription>{type.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-body italic text-on-surface-variant">
                {type.emptyText}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
