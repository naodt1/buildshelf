"use server";

import { refresh } from "next/cache";
import { checkPassword, currentSessionId, destroySession, getUser, hashPassword } from "@/lib/auth";
import { HANDLE_RE, MIN_PASSWORD } from "@/lib/config";
import { db } from "@/lib/db";
import { allow } from "@/lib/ratelimit";
import { removeImage } from "@/lib/upload";

export type AccountResult = { error?: string; ok?: boolean };

export async function updateProfile(input: { handle: string; bio: string }): Promise<AccountResult> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  const handle = input.handle.trim().toLowerCase();
  if (!HANDLE_RE.test(handle) || handle.length > 30) return { error: "Usernames are 2–30 letters, numbers, _ . or -" };
  if (handle !== u.handle) {
    if (!(await allow(`rename:${u.id}`, 3, 86400))) return { error: "You can change your username 3 times a day" };
    if (await db.user.findUnique({ where: { handle } })) return { error: "That username is taken" };
  }
  await db.user.update({ where: { id: u.id }, data: { handle, bio: input.bio.trim().slice(0, 160) || null } });
  refresh();
  return { ok: true };
}

export async function changePassword(input: { current: string; next: string }): Promise<AccountResult> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  if (!u.email) return { error: "Add an email first. You signed in with GitHub." };
  if (input.next.length < MIN_PASSWORD) return { error: "New password needs at least 8 characters" };
  if (input.next.length > 200) return { error: "That password is too long" };
  if (!(await allow(`pw:${u.id}`, 5, 900))) return { error: "Too many attempts. Wait 15 minutes." };
  if (u.passwordHash && !(await checkPassword(input.current, u.passwordHash))) return { error: "Current password is wrong" };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(input.next) } });
  // Sign out every other device; this one stays signed in.
  await db.session.deleteMany({ where: { userId: u.id, id: { not: await currentSessionId() } } });
  return { ok: true };
}

export async function signOutEverywhere(): Promise<AccountResult> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  await db.session.deleteMany({ where: { userId: u.id } });
  await destroySession();
  refresh();
  return { ok: true };
}

export async function disconnectGithub(): Promise<AccountResult> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  if (!u.passwordHash) return { error: "Set a password first, or you won't be able to log in" };
  await db.user.update({ where: { id: u.id }, data: { githubId: null, githubLogin: null, githubToken: null } });
  refresh();
  return { ok: true };
}

/** Deletes the account and everything it owns. `confirm` must equal the handle. */
export async function deleteAccount(confirm: string): Promise<AccountResult> {
  const u = await getUser();
  if (!u) return { error: "Log in first" };
  if (confirm.trim().toLowerCase() !== u.handle) return { error: `Type ${u.handle} to confirm` };
  const [shots, projects] = await Promise.all([
    db.buildShot.findMany({ where: { build: { userId: u.id } }, select: { url: true } }),
    db.project.findMany({ where: { campaign: { userId: u.id }, imageUrl: { not: null } }, select: { imageUrl: true } }),
  ]);
  await db.user.delete({ where: { id: u.id } }); // cascades to builds, campaigns, votes, tokens, sessions
  await Promise.all([...shots.map((s) => s.url), ...projects.map((p) => p.imageUrl!)].map(removeImage));
  await destroySession();
  return { ok: true };
}
