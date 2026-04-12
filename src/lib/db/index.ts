import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type NeonDb = ReturnType<typeof drizzle<typeof schema>>;

/**
 * Lazy DB handle. We avoid calling `neon(process.env.DATABASE_URL!)` at module load
 * time so routes that never touch the database (and pages that gate on the env var
 * before importing anything db-related) can still render when DATABASE_URL is unset.
 *
 * Use via `db()` — NOT as a top-level identifier. The Proxy below keeps the old
 * `db.select(...)` call sites working for any lazy-initialized consumers.
 */
let cached: NeonDb | null = null;

function init(): NeonDb {
  if (cached) return cached;
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. See .env.local.example for the expected format.",
    );
  }
  const sql = neon(process.env.DATABASE_URL);
  cached = drizzle(sql, { schema });
  return cached;
}

/**
 * Proxy that defers connection until first method access. Lets callers keep
 * writing `db.select(...)` / `db.insert(...)` / `db.transaction(...)` without
 * having to call `db()` first. Throws on method access if DATABASE_URL is missing.
 */
export const db = new Proxy({} as NeonDb, {
  get(_target, prop, receiver) {
    const real = init();
    const value = Reflect.get(real, prop, receiver);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
