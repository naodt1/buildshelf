import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

/**
 * Fixed-window rate limit backed by Postgres, so it holds across serverless instances.
 * Returns true when the call is allowed.
 */
export async function allow(key: string, limit: number, windowSec: number): Promise<boolean> {
  const resetAt = new Date(Date.now() + windowSec * 1000);
  // One statement: start a fresh window if the old one expired, otherwise count up.
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" < now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < now() THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  // Occasionally clear out expired windows.
  if (Math.random() < 0.05) await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  return (rows[0]?.count ?? 0) <= limit;
}

/** Hashed client IP for keying anonymous limits; the raw address is never stored. */
export async function clientIp(h?: Headers) {
  const hs = h ?? (await headers());
  const ip = hs.get("x-real-ip") || hs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(`buildshelf:${ip}`).digest("base64url").slice(0, 22);
}
