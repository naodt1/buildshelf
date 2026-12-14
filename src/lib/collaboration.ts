import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { BuildError } from "./builds";

export const onShelf = (userId: string) => ({
  OR: [{ userId }, { collaboration: { userId, acceptedAt: { not: null } } }],
} satisfies Prisma.BuildWhereInput);

export async function incomingInvites(userId: string) {
  return db.collaboration.findMany({
    where: { userId, acceptedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, build: { select: { title: true, user: { select: { handle: true } } } } },
  });
}

export async function invitePartner(ownerId: string, buildId: string, handle: string) {
  const name = typeof handle === "string" ? handle.trim().replace(/^@/, "").toLowerCase() : "";
  if (!name || typeof buildId !== "string") throw new BuildError("Enter a username");
  const owner = await db.build.findFirst({ where: { id: buildId, userId: ownerId }, select: { id: true } });
  if (!owner) throw new BuildError("Only the project owner can invite a cofounder");
  const user = await db.user.findUnique({ where: { handle: name }, select: { id: true } });
  if (!user) throw new BuildError("No builder with that username");
  if (user.id === ownerId) throw new BuildError("Choose someone other than yourself");
  try {
    await db.collaboration.create({ data: { buildId, userId: user.id } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new BuildError("This project already has a cofounder or pending invite");
    throw e;
  }
}

export type PartnerAction = "accept" | "decline" | "cancel" | "remove" | "leave";

export async function changePartner(userId: string, id: string, action: PartnerAction) {
  if (typeof id !== "string" || !id) throw new BuildError("Invalid invitation");
  // Target the specific invitation and state so a stale tab cannot act on a replacement.
  let count = 0;
  if (action === "accept") {
    ({ count } = await db.collaboration.updateMany({
      where: { id, userId, acceptedAt: null }, data: { acceptedAt: new Date() },
    }));
  } else if (action === "decline" || action === "leave" || action === "cancel" || action === "remove") {
    const actor = action === "cancel" || action === "remove" ? { build: { userId } } : { userId };
    ({ count } = await db.collaboration.deleteMany({
      where: { id, ...actor, acceptedAt: action === "decline" || action === "cancel" ? null : { not: null } },
    }));
  }
  if (!count) throw new BuildError("This invitation has changed. Refresh your shelf.");
}
