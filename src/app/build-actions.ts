"use server";

import { refresh } from "next/cache";
import { getUser } from "@/lib/auth";
import { BuildError, logUpdate, makeCover, removeBuild, removeShot, saveBuild } from "@/lib/build-ops";
import type { BuildInput } from "@/lib/builds";
import { changePartner, invitePartner, onShelf, type PartnerAction } from "@/lib/collaboration";
import { db } from "@/lib/db";
import { createApiToken } from "@/lib/tokens";

export type Result<T = object> = ({ error?: undefined } & T) | { error: string };

async function run<T extends object>(fn: (userId: string) => Promise<T>): Promise<Result<T>> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  try {
    return await fn(u.id);
  } catch (e) {
    if (e instanceof BuildError) return { error: e.message };
    throw e;
  }
}

export async function createBuild(input: BuildInput) {
  return run(async (uid) => {
    const b = await saveBuild(uid, input);
    return { id: b.id };
  });
}

export async function updateBuild(id: string, input: BuildInput) {
  return run(async (uid) => {
    await saveBuild(uid, input, id);
    refresh();
    return {};
  });
}

export async function setVisibility(id: string, visibility: "private" | "public") {
  return updateBuild(id, { visibility });
}

export async function deleteBuild(id: string) {
  return run(async (uid) => {
    await removeBuild(uid, id);
    return {};
  });
}

export async function addBuildUpdate(id: string, body: string) {
  return run(async (uid) => {
    await logUpdate(uid, id, body);
    refresh();
    return {};
  });
}

export async function deleteBuildUpdate(updateId: string) {
  return run(async (uid) => {
    if (typeof updateId !== "string") throw new BuildError("Invalid update");
    const { count } = await db.buildUpdate.deleteMany({
      where: { id: updateId, OR: [{ build: { userId: uid } }, { authorId: uid, build: onShelf(uid) }] },
    });
    if (!count) throw new BuildError("You can’t remove this update");
    refresh();
    return {};
  });
}

export async function deleteShot(shotId: string) {
  return run(async (uid) => {
    await removeShot(uid, shotId);
    refresh();
    return {};
  });
}

export async function coverShot(shotId: string) {
  return run(async (uid) => {
    await makeCover(uid, shotId);
    refresh();
    return {};
  });
}

export async function createToken(name: string) {
  return run(async (uid) => {
    const n = await db.apiToken.count({ where: { userId: uid, scope: "full" } });
    if (n >= 10) throw new BuildError("You have 10 tokens; revoke one first");
    const { token } = await createApiToken(uid, name || "Claude");
    refresh();
    return { token };
  });
}

export async function revokeToken(id: string) {
  return run(async (uid) => {
    await db.apiToken.deleteMany({ where: { id, userId: uid } });
    refresh();
    return {};
  });
}

export async function saveBio(bio: string) {
  return run(async (uid) => {
    await db.user.update({ where: { id: uid }, data: { bio: bio.trim().slice(0, 160) || null } });
    refresh();
    return {};
  });
}


export async function inviteCofounder(buildId: string, handle: string) {
  return run(async uid => {
    await invitePartner(uid, buildId, handle);
    refresh();
    return {};
  });
}

export async function respondToCollaboration(id: string, action: PartnerAction) {
  return run(async uid => {
    await changePartner(uid, id, action);
    if (action !== "leave") refresh();
    return {};
  });
}
