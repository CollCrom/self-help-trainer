import {
  pgTable,
  serial,
  date,
  numeric,
  integer,
  text,
  boolean,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Daily Check-in
// ---------------------------------------------------------------------------

/**
 * Core daily metrics — numeric/scale fields that benefit from direct columns
 * for fast aggregation queries and charting.
 */
export const dailyLogs = pgTable("daily_logs", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  waterAmount: numeric("water_amount"),
  sleepHours: numeric("sleep_hours"),
  recoveryScore: integer("recovery_score"), // 1-5
  mood: integer("mood"), // 1-5
  meditationMinutes: integer("meditation_minutes"),
  calories: integer("calories"),
  deepWorkHours: numeric("deep_work_hours"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/**
 * Flexible boolean/checkbox habits (EAV pattern).
 * Easy to add new habits without schema migrations.
 *
 * Slugs: rest_day, meditation, journaling, alcohol_free, supplements,
 *        learned_new, screen_time_ok, time_outside, no_phone_in_bed, stretching
 *
 * NOTE: "meditation" is dual-storage — checkbox here, minutes in daily_logs.meditation_minutes.
 */
export const dailyHabits = pgTable(
  "daily_habits",
  {
    id: serial("id").primaryKey(),
    date: date("date").notNull(),
    habitSlug: text("habit_slug").notNull(),
    value: boolean("value").notNull().default(false),
  },
  (table) => [unique("daily_habits_date_slug").on(table.date, table.habitSlug)]
);

// ---------------------------------------------------------------------------
// Exercise Sessions
// ---------------------------------------------------------------------------

export const exerciseSessions = pgTable("exercise_sessions", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  type: text("type").notNull(), // 'lift' | 'climb' | 'run'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** One row = one set. set_number tracks order within an exercise. */
export const liftSets = pgTable("lift_sets", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => exerciseSessions.id, { onDelete: "cascade" }),
  exercise: text("exercise").notNull(),
  setNumber: integer("set_number").notNull(),
  reps: integer("reps").notNull(),
  weight: numeric("weight").notNull(),
});

export const climbingLogs = pgTable("climbing_logs", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => exerciseSessions.id, { onDelete: "cascade" }),
  grade: text("grade").notNull(),
  style: text("style").notNull(), // 'boulder' | 'sport' | 'trad'
  result: text("result").notNull(), // 'send' | 'attempt' | 'flash'
  wall: text("wall"),
});

export const runLogs = pgTable("run_logs", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => exerciseSessions.id, { onDelete: "cascade" }),
  distanceMiles: numeric("distance_miles").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
});

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  totalPages: integer("total_pages").notNull(),
  status: text("status").notNull().default("reading"), // 'reading' | 'completed' | 'dropped'
  startedAt: date("started_at"),
  finishedAt: date("finished_at"),
});

export const readingEntries = pgTable("reading_entries", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  pagesRead: integer("pages_read").notNull(),
});
