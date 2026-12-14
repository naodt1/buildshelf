import "server-only";
import type { Prisma } from "@prisma/client";
import { onShelf } from "./collaboration";
import { db } from "./db";

const builder = { handle: true, avatarUrl: true } as const;
const partnerSelect = { acceptedAt: true, user: { select: builder } } as const;

const cardSelect = {
  id: true,
  title: true,
  tagline: true,
  status: true,
  visibility: true,
  madeWith: true,
  stack: true,
  tokensBurned: true,
  updatedAt: true,
  user: { select: builder },
  collaboration: { select: partnerSelect },
  shots: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
  _count: { select: { shots: true, updates: true } },
} satisfies Prisma.BuildSelect;

type CardRow = Prisma.BuildGetPayload<{ select: typeof cardSelect }>;

export type BuildCardData = {
  id: string;
  title: string;
  tagline: string | null;
  status: string;
  visibility: string;
  madeWith: string[];
  stack: string[];
  tokensBurned: bigint | null;
  updatedAt: Date;
  handle: string;
  partner: { handle: string; avatarUrl: string | null } | null;
  avatarUrl: string | null;
  cover: string | null;
  shotCount: number;
  updateCount: number;
};

// Only the original local Buildshelf demo has this obsolete link-preview cover.
// Keep the original in its gallery and honor any replacement selected by the owner.
export function previewCover(title: string, url?: string) {
  return title === "Buildshelf" && url === "/uploads/0d8f6bd3992d280563777e25.png"
    ? "/buildshelf-home.webp"
    : url ?? null;
}

const toCard = (b: CardRow): BuildCardData => ({
  id: b.id,
  title: b.title,
  tagline: b.tagline,
  status: b.status,
  visibility: b.visibility,
  madeWith: b.madeWith,
  stack: b.stack,
  tokensBurned: b.tokensBurned,
  updatedAt: b.updatedAt,
  handle: b.user.handle,
  partner: b.collaboration?.acceptedAt ? b.collaboration.user : null,
  avatarUrl: b.user.avatarUrl,
  cover: previewCover(b.title, b.shots[0]?.url),
  shotCount: b._count.shots,
  updateCount: b._count.updates,
});

/** Public builds, newest activity first. */
export async function getExplore(opts: { tool?: string; stack?: string; status?: string; q?: string; skip?: number; take?: number } = {}) {
  const where: Prisma.BuildWhereInput = { visibility: "public" };
  if (opts.tool) where.madeWith = { has: opts.tool };
  if (opts.stack) where.stack = { has: opts.stack };
  if (opts.status) where.status = opts.status;
  if (opts.q) {
    // Match partial, case-insensitive stack and tool names in the Postgres arrays.
    const labels = await db.$queryRaw<{ label: string }[]>`
      SELECT DISTINCT label FROM "Build", unnest(stack || "madeWith") AS label
      WHERE visibility = 'public' AND strpos(lower(label), lower(${opts.q})) > 0`;
    const names = labels.map(row => row.label);
    const contains = opts.q.replace(/[\\%_]/g, "\\$&");
    const handle = { contains: contains.replace(/^@(?=.)/, ""), mode: "insensitive" as const };
    where.OR = [
      { title: { contains, mode: "insensitive" } },
      { tagline: { contains, mode: "insensitive" } },
      { user: { handle } },
      { collaboration: { acceptedAt: { not: null }, user: { handle } } },
      { stack: { hasSome: names } }, { madeWith: { hasSome: names } },
    ];
  }
  const rows = await db.build.findMany({
    where, select: cardSelect, orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    skip: opts.skip, take: opts.take ?? 60,
  });
  return rows.map(toCard);
}

/** The AI tools used across public builds, most common first. */
export async function getToolCounts(limit = 8) {
  const rows = await db.$queryRaw<{ tool: string; n: bigint }[]>`
    SELECT t AS tool, COUNT(*) AS n FROM "Build", unnest("madeWith") AS t
    WHERE visibility = 'public' GROUP BY t ORDER BY n DESC, t ASC LIMIT ${limit}`;
  return rows.map((r) => ({ tool: r.tool, count: Number(r.n) }));
}

export async function getMyBuilds(userId: string) {
  const rows = await db.build.findMany({ where: onShelf(userId), select: cardSelect, orderBy: { updatedAt: "desc" } });
  return rows.map(toCard);
}

export async function getProfile(handle: string, viewerId: string | null) {
  const user = await db.user.findUnique({ where: { handle: handle.toLowerCase() }, select: { id: true, handle: true, avatarUrl: true, bio: true, createdAt: true } });
  if (!user) return null;
  const own = viewerId === user.id;
  const rows = await db.build.findMany({
    where: { ...onShelf(user.id), ...(own ? {} : { visibility: "public" }) },
    select: cardSelect,
    orderBy: { updatedAt: "desc" },
  });
  return { user, own, builds: rows.map(toCard) };
}

/** A build with everything for its page. Private builds require accepted membership. */
export async function getBuild(id: string, viewerId: string | null) {
  const b = await db.build.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, handle: true, avatarUrl: true } },
      collaboration: { select: { id: true, userId: true, ...partnerSelect } },
      shots: { orderBy: { position: "asc" } },
      updates: { include: { author: { select: { handle: true } } }, orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!b) return null;
  const own = viewerId === b.userId;
  const partner = b.collaboration?.acceptedAt ? b.collaboration.user : null;
  const canEdit = own || (!!partner && viewerId === b.collaboration?.userId);
  if (b.visibility !== "public" && !canEdit) return null;
  return { ...b, collaboration: canEdit ? b.collaboration : null, own, canEdit, partner };
}

export type FullBuild = NonNullable<Awaited<ReturnType<typeof getBuild>>>;

/** People who most recently updated a public build. */
export async function getActiveBuilders(n = 6) {
  const rows = await db.build.findMany({
    where: { visibility: "public" },
    orderBy: { updatedAt: "desc" },
    distinct: ["userId"],
    take: n,
    select: {
      user: { select: { id: true, ...builder } },
      collaboration: { select: { acceptedAt: true, user: { select: { id: true, ...builder } } } },
    },
  });
  const people = rows.flatMap(r => r.collaboration?.acceptedAt ? [r.user, r.collaboration.user] : [r.user]);
  return Array.from(new Map(people.map(person => [person.id, person])).values()).slice(0, n);
}

export function getTokens(userId: string) {
  return db.apiToken.findMany({
    where: { userId, scope: "full" },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, prefix: true, lastUsedAt: true, createdAt: true },
  });
}
