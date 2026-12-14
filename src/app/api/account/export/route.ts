import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

/** Download everything we store about the signed-in user, as JSON. */
export async function GET() {
  const u = await getUser();
  if (!u) return Response.json({ error: "Log in first" }, { status: 401 });
  const data = await db.user.findUnique({
    where: { id: u.id },
    select: {
      handle: true, email: true, bio: true, avatarUrl: true, githubLogin: true, createdAt: true,
      builds: { include: { shots: true, updates: true, collaboration: { select: { acceptedAt: true, user: { select: { handle: true } } } } } },
      campaigns: { include: { projects: true, commitment: true } },
      votes: { select: { campaignId: true, projectId: true, reason: true, createdAt: true } },
      tokens: { select: { name: true, prefix: true, scope: true, createdAt: true, lastUsedAt: true, expiresAt: true } },
    },
  });
  return new Response(JSON.stringify(data, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="buildshelf-${u.handle}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
