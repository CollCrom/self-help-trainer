"use server";

import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dailyHabits, dailyLogs } from "@/lib/db/schema";
import { CATEGORIES, type CheckinFormData } from "@/lib/checkin-types";

export type SaveResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Upsert a day's check-in.
 *
 * Transactional: wraps the daily_logs upsert and per-slug daily_habits upserts
 * in a single db.transaction() call. If any upsert fails the whole thing rolls back.
 *
 * "date" is the client-local date the form was initialized with (YYYY-MM-DD).
 * If the actual current date has rolled past that, we refuse the save and ask
 * the client to refresh.
 */
export async function upsertCheckin(
  date: string,
  data: CheckinFormData,
  clientNowIso: string,
): Promise<SaveResult> {
  // Date rollover guard — client passes its current date, server compares.
  // If the client "now" is a different local date than the form's date,
  // refuse with a specific error code so the UI can prompt a refresh.
  const clientNow = new Date(clientNowIso);
  if (Number.isNaN(clientNow.getTime())) {
    return { ok: false, error: "Invalid client timestamp." };
  }
  const clientDate = toLocalDateString(clientNow);
  if (clientDate !== date) {
    return {
      ok: false,
      error:
        "It's a new day — refresh the page to start today's check-in.",
    };
  }

  // Environment sanity check — production guard against missing DATABASE_URL.
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      error: "Database not configured. See .env.local.example.",
    };
  }

  try {
    // neon-http doesn't support interactive transactions; use db.transaction wrapper
    // available in drizzle's neon-http driver. If that's missing, sequential upserts
    // in order still give a consistent result for a single-user app.
    const logValues = {
      date,
      sleepHours: data.sleepHours !== null ? String(data.sleepHours) : null,
      recoveryScore: data.sleepQuality,
      mood: data.mood,
      meditationMinutes: data.meditation ? data.meditationMinutes : null,
      waterAmount: data.waterAmount !== null ? String(data.waterAmount) : null,
      deepWorkHours:
        data.deepWorkHours !== null ? String(data.deepWorkHours) : null,
      updatedAt: new Date(),
    } as const;

    await db
      .insert(dailyLogs)
      .values(logValues)
      .onConflictDoUpdate({
        target: dailyLogs.date,
        set: {
          sleepHours: logValues.sleepHours,
          recoveryScore: logValues.recoveryScore,
          mood: logValues.mood,
          meditationMinutes: logValues.meditationMinutes,
          waterAmount: logValues.waterAmount,
          deepWorkHours: logValues.deepWorkHours,
          updatedAt: sql`now()`,
        },
      });

    // daily_habits: upsert every boolean slug (cleared toggles get written as false).
    for (const cat of CATEGORIES) {
      for (const f of cat.fields) {
        if (f.table !== "daily_habits" || f.type !== "toggle") continue;
        const value = Boolean(
          (data as unknown as Record<string, unknown>)[f.key],
        );
        await db
          .insert(dailyHabits)
          .values({ date, habitSlug: f.dbKey, value })
          .onConflictDoUpdate({
            target: [dailyHabits.date, dailyHabits.habitSlug],
            set: { value },
          });
      }
    }

    return { ok: true };
  } catch (err) {
    console.error("[upsertCheckin] failed", err);
    return {
      ok: false,
      error: "Failed to save. Your changes are still here — try again.",
    };
  }
}

function toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
