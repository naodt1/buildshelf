import "server-only";
import { buildData, BuildError, LIMITS, MAX_SHOTS, type BuildInput } from "./builds";
import { onShelf } from "./collaboration";
import { db } from "./db";
import { MAX_IMAGE_BYTES, removeImage, sniffImage, storeImage } from "./upload";

export { BuildError };

export async function editableBuild(userId: string, id: string) {
  const build = await db.build.findUnique({ where: { id, ...onShelf(userId) } });
  if (!build) throw new BuildError("Build not found on your shelf");
  return build;
}

/** Loads a build the user owns, or throws. */
export async function ownBuild(userId: string, id: string) {
  const b = await db.build.findUnique({ where: { id } });
  if (!b || b.userId !== userId) throw new BuildError("Build not found on your shelf");
  return b;
}

/** Creates a build, or updates the given fields of an existing one. */
export async function saveBuild(userId: string, input: BuildInput, id?: string) {
  if (id) {
    const b = await editableBuild(userId, id);
    const data = buildData(input, true);
    if (b.userId !== userId && data.visibility !== undefined)
      throw new BuildError("Only the owner can change visibility");
    if (data.visibility === "public" && !b.publishedAt) data.publishedAt = new Date();
    return db.build.update({ where: { id, ...onShelf(userId) }, data });
  }
  const data = buildData(input, false);
  const count = await db.build.count({ where: { userId } });
  if (count >= 500) throw new BuildError("Your shelf is full (500 builds)");
  return db.build.create({
    data: { ...(data as { title: string }), userId, publishedAt: data.visibility === "public" ? new Date() : null },
  });
}

export async function removeBuild(userId: string, id: string) {
  await ownBuild(userId, id);
  const shots = await db.buildShot.findMany({ where: { buildId: id }, select: { url: true } });
  await db.build.delete({ where: { id } });
  await Promise.all(shots.map((s) => removeImage(s.url)));
}

export async function logUpdate(userId: string, buildId: string, body: string) {
  await editableBuild(userId, buildId);
  const text = body.trim().slice(0, LIMITS.update);
  if (!text) throw new BuildError("Write what changed");
  const [u] = await db.$transaction([
    db.buildUpdate.create({ data: { buildId, body: text, authorId: userId } }),
    db.build.update({ where: { id: buildId, ...onShelf(userId) }, data: { updatedAt: new Date() } }),
  ]);
  return u;
}

/** Validates and stores one screenshot. `cover` puts it first. */
export async function addShot(userId: string, buildId: string, buf: Buffer, opts: { caption?: string | null; cover?: boolean } = {}) {
  await editableBuild(userId, buildId);
  if (buf.length > MAX_IMAGE_BYTES) throw new BuildError("Screenshots can be at most 4 MB");
  if (!sniffImage(buf)) throw new BuildError("Screenshots must be PNG, JPG, WebP or GIF");
  const shots = await db.buildShot.findMany({ where: { buildId }, orderBy: { position: "asc" }, select: { id: true, position: true } });
  if (shots.length >= MAX_SHOTS) throw new BuildError(`A build can have ${MAX_SHOTS} screenshots; delete one first`);
  const url = await storeImage(buf, "shots");
  const caption = opts.caption?.trim().slice(0, LIMITS.caption) || null;
  if (opts.cover) {
    const [shot] = await db.$transaction([
      db.buildShot.create({ data: { buildId, url, caption, position: 0 } }),
      ...shots.map((s, i) => db.buildShot.update({ where: { id: s.id }, data: { position: i + 1 } })),
      db.build.update({ where: { id: buildId, ...onShelf(userId) }, data: { updatedAt: new Date() } }),
    ]);
    return shot;
  }
  const position = shots.length ? shots[shots.length - 1].position + 1 : 0;
  const [shot] = await db.$transaction([
    db.buildShot.create({ data: { buildId, url, caption, position } }),
    db.build.update({ where: { id: buildId, ...onShelf(userId) }, data: { updatedAt: new Date() } }),
  ]);
  return shot;
}

async function ownShot(userId: string, shotId: string) {
  const s = await db.buildShot.findUnique({ where: { id: shotId, build: onShelf(userId) } });
  if (!s) throw new BuildError("Screenshot not found");
  return s;
}

export async function removeShot(userId: string, shotId: string) {
  const s = await ownShot(userId, shotId);
  await db.buildShot.delete({ where: { id: shotId, build: onShelf(userId) } });
  await removeImage(s.url);
}

/** Moves a screenshot to the front, making it the cover. */
export async function makeCover(userId: string, shotId: string) {
  const s = await ownShot(userId, shotId);
  const rest = await db.buildShot.findMany({ where: { buildId: s.buildId, NOT: { id: shotId } }, orderBy: { position: "asc" }, select: { id: true } });
  await db.$transaction([
    db.buildShot.update({ where: { id: shotId, build: onShelf(userId) }, data: { position: 0 } }),
    ...rest.map((r, i) => db.buildShot.update({ where: { id: r.id }, data: { position: i + 1 } })),
  ]);
}
