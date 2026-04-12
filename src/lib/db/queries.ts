import { eq } from "drizzle-orm";
import { db } from "./index";
import { dailyHabits, dailyLogs } from "./schema";
import {
  CATEGORIES,
  type CheckinFormData,
  EMPTY_CHECKIN,
} from "@/lib/checkin-types";

/**
 * Load today's (or any date's) check-in and shape it into CheckinFormData.
 * Returns null if no row exists in either table (first-log-of-the-day).
 */
export async function getCheckinForDate(
  date: string,
): Promise<CheckinFormData | null> {
  const [logRow] = await db
    .select()
    .from(dailyLogs)
    .where(eq(dailyLogs.date, date))
    .limit(1);

  const habitRows = await db
    .select()
    .from(dailyHabits)
    .where(eq(dailyHabits.date, date));

  if (!logRow && habitRows.length === 0) return null;

  // Seed with defaults, then overlay persisted values.
  const data: CheckinFormData = { ...EMPTY_CHECKIN };

  if (logRow) {
    // daily_logs → numeric fields. Schema uses numeric() (string) for some cols, integer for others.
    data.sleepHours =
      logRow.sleepHours !== null ? Number(logRow.sleepHours) : null;
    data.sleepQuality = logRow.recoveryScore ?? null;
    data.mood = logRow.mood ?? null;
    data.meditationMinutes = logRow.meditationMinutes ?? null;
    data.waterAmount =
      logRow.waterAmount !== null ? Number(logRow.waterAmount) : null;
    data.deepWorkHours =
      logRow.deepWorkHours !== null ? Number(logRow.deepWorkHours) : null;
  }

  if (habitRows.length > 0) {
    // Map habit_slug → form key by walking the CATEGORIES config.
    const slugToKey = new Map<string, keyof CheckinFormData>();
    for (const cat of CATEGORIES) {
      for (const f of cat.fields) {
        if (f.table === "daily_habits" && f.type === "toggle") {
          slugToKey.set(f.dbKey, f.key as keyof CheckinFormData);
        }
      }
    }
    for (const row of habitRows) {
      const key = slugToKey.get(row.habitSlug);
      if (key) {
        // Type assertion: we only put this slug into slugToKey for boolean fields
        (data as unknown as Record<string, unknown>)[key] = row.value;
      }
    }
  }

  return data;
}
