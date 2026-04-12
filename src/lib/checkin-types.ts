/**
 * Daily Check-in Form: types + CATEGORIES config.
 *
 * 16 fields across 6 categories. Dual-storage for meditation:
 *   - meditation (boolean) → daily_habits.meditation
 *   - meditation_minutes (numeric) → daily_logs.meditation_minutes
 *
 * Table hint on each field tells the server action where to persist it.
 * Variant hint drives visual rendering in the form (toggle | progress | rating | dashed).
 */

export type FieldType = "toggle" | "progress" | "rating" | "dashed";
export type FieldTable = "daily_logs" | "daily_habits";

export interface CheckinField {
  key: string; // camelCase in form state, snake_case in DB (habit_slug or column name)
  dbKey: string; // column name (daily_logs) or habit slug (daily_habits)
  label: string;
  type: FieldType;
  table: FieldTable;
  unit?: string;
  goal?: number; // for progress variant
  min?: number;
  max?: number;
  step?: number;
  conditionalOn?: string; // only render if this form key is truthy
}

export interface CheckinCategory {
  id: string;
  label: string;
  icon: string; // Material Symbols icon name
  accentVar: string; // CSS variable for the accent color (category header text/icon)
  fields: CheckinField[];
}

/**
 * Form state shape. Boolean habits default to false; numeric fields default to null
 * (distinguishes "not logged" from "0"). Rating (mood, sleep_quality) is number | null.
 * Notes is string ("" = not logged).
 */
export interface CheckinFormData {
  // Sleep & Recovery
  sleepHours: number | null;
  sleepQuality: number | null; // 1-5 rating
  dreamed: boolean;

  // Mental
  meditation: boolean;
  meditationMinutes: number | null;
  mood: number | null; // 1-5
  journaled: boolean;

  // Diet
  waterAmount: number | null;

  // Career
  deepWorkHours: number | null;
  learnedSomething: boolean;

  // General
  readToday: boolean;
  outside: boolean;

  // Notes (not counted toward 16)
  notes: string;
}

export const EMPTY_CHECKIN: CheckinFormData = {
  sleepHours: null,
  sleepQuality: null,
  dreamed: false,
  meditation: false,
  meditationMinutes: null,
  mood: null,
  journaled: false,
  waterAmount: null,
  deepWorkHours: null,
  learnedSomething: false,
  readToday: false,
  outside: false,
  notes: "",
};

/**
 * 16-field roster used to compute "X / 16 logged" progress.
 * `notes` is intentionally excluded.
 */
export const HABIT_FIELD_KEYS: (keyof CheckinFormData)[] = [
  "sleepHours",
  "sleepQuality",
  "dreamed",
  "meditation",
  "meditationMinutes",
  "mood",
  "journaled",
  "waterAmount",
  "deepWorkHours",
  "learnedSomething",
  "readToday",
  "outside",
];

export function isFieldLogged(
  key: keyof CheckinFormData,
  data: CheckinFormData,
): boolean {
  const value = data[key];
  if (typeof value === "boolean") return value === true;
  if (typeof value === "number") return value > 0;
  if (value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return false;
}

export function countLogged(data: CheckinFormData): number {
  return HABIT_FIELD_KEYS.filter((k) => isFieldLogged(k, data)).length;
}

export const CATEGORIES: CheckinCategory[] = [
  {
    id: "sleep",
    label: "Sleep & Recovery",
    icon: "bedtime",
    accentVar: "--color-category-sleep",
    fields: [
      {
        key: "sleepHours",
        dbKey: "sleep_hours",
        label: "Hours of sleep",
        type: "progress",
        table: "daily_logs",
        unit: "hrs",
        goal: 8,
        min: 0,
        max: 12,
        step: 0.5,
      },
      {
        key: "sleepQuality",
        dbKey: "recovery_score",
        label: "Recovery / rest quality",
        type: "rating",
        table: "daily_logs",
        min: 1,
        max: 5,
      },
      {
        key: "dreamed",
        dbKey: "dreamed",
        label: "Remembered a dream",
        type: "toggle",
        table: "daily_habits",
      },
    ],
  },
  {
    id: "mental",
    label: "Mind",
    icon: "psychology",
    accentVar: "--color-category-mental",
    fields: [
      {
        key: "meditation",
        dbKey: "meditation",
        label: "Meditated",
        type: "toggle",
        table: "daily_habits",
      },
      {
        key: "meditationMinutes",
        dbKey: "meditation_minutes",
        label: "Meditation minutes",
        type: "progress",
        table: "daily_logs",
        unit: "min",
        goal: 10,
        min: 0,
        max: 60,
        step: 1,
        conditionalOn: "meditation",
      },
      {
        key: "mood",
        dbKey: "mood",
        label: "Mood",
        type: "rating",
        table: "daily_logs",
        min: 1,
        max: 5,
      },
      {
        key: "journaled",
        dbKey: "journaling",
        label: "Journaled",
        type: "toggle",
        table: "daily_habits",
      },
    ],
  },
  {
    id: "diet",
    label: "Body & Diet",
    icon: "restaurant",
    accentVar: "--color-category-diet",
    fields: [
      {
        key: "waterAmount",
        dbKey: "water_amount",
        label: "Water intake",
        type: "progress",
        table: "daily_logs",
        unit: "oz",
        goal: 64,
        min: 0,
        max: 128,
        step: 4,
      },
    ],
  },
  {
    id: "career",
    label: "Work & Growth",
    icon: "work",
    accentVar: "--color-category-career",
    fields: [
      {
        key: "deepWorkHours",
        dbKey: "deep_work_hours",
        label: "Deep work",
        type: "progress",
        table: "daily_logs",
        unit: "hrs",
        goal: 4,
        min: 0,
        max: 12,
        step: 0.5,
      },
      {
        key: "learnedSomething",
        dbKey: "learned_new",
        label: "Learned something new",
        type: "toggle",
        table: "daily_habits",
      },
    ],
  },
  {
    id: "general",
    label: "Life",
    icon: "wb_sunny",
    accentVar: "--color-category-general",
    fields: [
      {
        key: "readToday",
        dbKey: "read_today",
        label: "Read today",
        type: "toggle",
        table: "daily_habits",
      },
      {
        key: "outside",
        dbKey: "time_outside",
        label: "Time outside",
        type: "toggle",
        table: "daily_habits",
      },
    ],
  },
  {
    id: "notes",
    label: "Reflection",
    icon: "draw",
    accentVar: "--color-category-water",
    fields: [
      {
        key: "notes",
        dbKey: "notes",
        label: "What's on your mind today?",
        type: "dashed",
        table: "daily_habits", // not actually persisted yet — no notes column
      },
    ],
  },
];

/**
 * All boolean-habit slugs used by the form. Server Action uses this list to
 * upsert every habit on save (cleared toggles stored as false).
 */
export const HABIT_SLUGS: string[] = CATEGORIES.flatMap((c) =>
  c.fields
    .filter((f) => f.table === "daily_habits" && f.type === "toggle")
    .map((f) => f.dbKey),
);
