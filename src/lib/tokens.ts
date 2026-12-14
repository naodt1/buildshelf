import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Creates a token and returns the plaintext once; only its hash is stored. */
export async function createApiToken(userId: string, name: string, opts: { scope?: string; ttlMs?: number } = {}) {
  const token = `bs_${randomBytes(24).toString("base64url")}`;
  const row = await db.apiToken.create({
    data: {
      userId,
      name: name.trim().slice(0, 60) || "Token",
      tokenHash: hash(token),
      prefix: token.slice(0, 9),
      scope: opts.scope ?? "full",
      expiresAt: opts.ttlMs ? new Date(Date.now() + opts.ttlMs) : null,
    },
  });
  return { token, row };
}

export function bearer(req: Request) {
  const h = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(\S+)$/i.exec(h);
  return m?.[1] ?? null;
}

/**
 * The user behind a token, if it's valid for `scope`. A "full" token works for every scope;
 * an upload ticket ("upload:<buildId>") only for its own build.
 */
export async function userForToken(token: string | null, scope = "full") {
  if (!token || !token.startsWith("bs_")) return null;
  const t = await db.apiToken.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  if (!t) return null;
  if (t.expiresAt && t.expiresAt < new Date()) return null;
  if (t.scope !== "full" && t.scope !== scope) return null;
  if (!t.lastUsedAt || Date.now() - t.lastUsedAt.getTime() > 5 * 60_000)
    await db.apiToken.update({ where: { id: t.id }, data: { lastUsedAt: new Date() } }).catch(() => {});
  return t.user;
}

/** Deletes expired upload tickets. Cheap; called when new tickets are issued. */
export const sweepTickets = () => db.apiToken.deleteMany({ where: { scope: { startsWith: "upload:" }, expiresAt: { lt: new Date() } } });
