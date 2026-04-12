import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import {
  dailyLogs,
  dailyHabits,
  exerciseSessions,
  liftSets,
  climbingLogs,
  runLogs,
  books,
  readingEntries,
} from "./schema";

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is not set. Skipping seed.");
    process.exit(1);
  }

  const sql = neon(connectionString);
  const db = drizzle(sql);

  console.log("Seeding database...");

  // Helper: get date string N days ago
  function daysAgo(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split("T")[0];
  }

  // ---------------------------------------------------------------------------
  // Daily logs for the past 7 days
  // ---------------------------------------------------------------------------
  const dailyLogRows = [];
  for (let i = 6; i >= 0; i--) {
    dailyLogRows.push({
      date: daysAgo(i),
      waterAmount: String(6 + Math.floor(Math.random() * 6)), // 6-11 glasses
      sleepHours: String((6 + Math.random() * 3).toFixed(1)), // 6.0-9.0 hours
      recoveryScore: Math.min(5, Math.max(1, Math.floor(Math.random() * 5) + 1)),
      mood: Math.min(5, Math.max(1, Math.floor(Math.random() * 5) + 1)),
      meditationMinutes: Math.random() > 0.3 ? Math.floor(Math.random() * 20) + 5 : 0,
      calories: 1800 + Math.floor(Math.random() * 700),
      deepWorkHours: String((1 + Math.random() * 5).toFixed(1)),
    });
  }
  await db.insert(dailyLogs).values(dailyLogRows);
  console.log(`  Inserted ${dailyLogRows.length} daily logs`);

  // ---------------------------------------------------------------------------
  // Daily habits for the past 7 days
  // ---------------------------------------------------------------------------
  const habitSlugs = [
    "rest_day",
    "meditation",
    "journaling",
    "alcohol_free",
    "supplements",
    "learned_new",
    "screen_time_ok",
    "time_outside",
    "no_phone_in_bed",
    "stretching",
  ];

  const habitRows = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = daysAgo(i);
    for (const slug of habitSlugs) {
      // Each habit has ~60% chance of being true on any given day
      habitRows.push({
        date: dateStr,
        habitSlug: slug,
        value: Math.random() > 0.4,
      });
    }
  }
  await db.insert(dailyHabits).values(habitRows);
  console.log(`  Inserted ${habitRows.length} daily habits`);

  // ---------------------------------------------------------------------------
  // Exercise sessions
  // ---------------------------------------------------------------------------

  // Lifting session 3 days ago
  const [liftSession] = await db
    .insert(exerciseSessions)
    .values({
      date: daysAgo(3),
      type: "lift",
      notes: "Upper body push day. Felt strong.",
    })
    .returning();

  await db.insert(liftSets).values([
    { sessionId: liftSession.id, exercise: "Bench Press", setNumber: 1, reps: 8, weight: "185" },
    { sessionId: liftSession.id, exercise: "Bench Press", setNumber: 2, reps: 8, weight: "185" },
    { sessionId: liftSession.id, exercise: "Bench Press", setNumber: 3, reps: 6, weight: "195" },
    { sessionId: liftSession.id, exercise: "Overhead Press", setNumber: 1, reps: 10, weight: "95" },
    { sessionId: liftSession.id, exercise: "Overhead Press", setNumber: 2, reps: 8, weight: "105" },
    { sessionId: liftSession.id, exercise: "Overhead Press", setNumber: 3, reps: 8, weight: "105" },
    { sessionId: liftSession.id, exercise: "Incline Dumbbell Press", setNumber: 1, reps: 12, weight: "55" },
    { sessionId: liftSession.id, exercise: "Incline Dumbbell Press", setNumber: 2, reps: 10, weight: "60" },
  ]);
  console.log("  Inserted lifting session with 8 sets");

  // Climbing session 2 days ago
  const [climbSession] = await db
    .insert(exerciseSessions)
    .values({
      date: daysAgo(2),
      type: "climb",
      notes: "Bouldering session at the gym. Working on overhangs.",
    })
    .returning();

  await db.insert(climbingLogs).values([
    { sessionId: climbSession.id, grade: "V3", style: "boulder", result: "flash", wall: "Overhang" },
    { sessionId: climbSession.id, grade: "V4", style: "boulder", result: "send", wall: "Slab" },
    { sessionId: climbSession.id, grade: "V5", style: "boulder", result: "attempt", wall: "Overhang" },
    { sessionId: climbSession.id, grade: "V3", style: "boulder", result: "send", wall: "Vertical" },
    { sessionId: climbSession.id, grade: "V5", style: "boulder", result: "send", wall: "Cave" },
  ]);
  console.log("  Inserted climbing session with 5 problems");

  // Running session yesterday
  const [runSession] = await db
    .insert(exerciseSessions)
    .values({
      date: daysAgo(1),
      type: "run",
      notes: "Easy morning jog around the park.",
    })
    .returning();

  await db.insert(runLogs).values({
    sessionId: runSession.id,
    distanceMiles: "3.2",
    durationMinutes: 28,
  });
  console.log("  Inserted running session");

  // ---------------------------------------------------------------------------
  // Books & reading entries
  // ---------------------------------------------------------------------------
  const [book1] = await db
    .insert(books)
    .values({
      title: "Atomic Habits",
      author: "James Clear",
      totalPages: 320,
      status: "reading",
      startedAt: daysAgo(14),
    })
    .returning();

  const [book2] = await db
    .insert(books)
    .values({
      title: "The Obstacle Is the Way",
      author: "Ryan Holiday",
      totalPages: 224,
      status: "reading",
      startedAt: daysAgo(7),
    })
    .returning();

  // Reading entries for book1 (past 7 days, skip a couple)
  const readingRows = [
    { bookId: book1.id, date: daysAgo(6), pagesRead: 25 },
    { bookId: book1.id, date: daysAgo(5), pagesRead: 18 },
    { bookId: book1.id, date: daysAgo(4), pagesRead: 32 },
    { bookId: book1.id, date: daysAgo(2), pagesRead: 20 },
    { bookId: book1.id, date: daysAgo(1), pagesRead: 15 },
    { bookId: book2.id, date: daysAgo(5), pagesRead: 30 },
    { bookId: book2.id, date: daysAgo(3), pagesRead: 22 },
    { bookId: book2.id, date: daysAgo(1), pagesRead: 28 },
  ];
  await db.insert(readingEntries).values(readingRows);
  console.log(`  Inserted 2 books with ${readingRows.length} reading entries`);

  console.log("\nSeed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
