import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { appUrl } from "@/lib/config";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Render per request: the database isn't reachable at build time.
  await connection();
  const base = appUrl();
  const now = new Date();
  const [builds, people] = await Promise.all([
    db.build.findMany({ where: { visibility: "public" }, select: { id: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 5000 }),
    db.user.findMany({ where: { OR: [{ builds: { some: { visibility: "public" } } }, { collaborations: { some: { acceptedAt: { not: null }, build: { visibility: "public" } } } }] }, select: { handle: true }, take: 5000 }),
  ]);
  const campaigns = await db.campaign.findMany({
    select: { id: true, createdAt: true, closesAt: true, status: true, projects: { select: { id: true } } },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });
  return [
    { url: base, changeFrequency: "daily", priority: 1, lastModified: now },
    { url: `${base}/explore`, changeFrequency: "hourly", priority: 0.9, lastModified: now },
    { url: `${base}/connect`, changeFrequency: "monthly", priority: 0.6 },
    ...builds.map((b) => ({ url: `${base}/b/${b.id}`, lastModified: b.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...people.map((p) => ({ url: `${base}/u/${p.handle}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    { url: `${base}/feed`, changeFrequency: "hourly", priority: 0.7, lastModified: now },
    { url: `${base}/feed?sort=new`, changeFrequency: "hourly", priority: 0.6 },
    { url: `${base}/feed?sort=ending`, changeFrequency: "hourly", priority: 0.6 },
    { url: `${base}/leaderboards`, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/brand`, changeFrequency: "yearly", priority: 0.2 },
    ...campaigns.flatMap((c) => {
      const open = c.status === "open" && c.closesAt > now;
      const entry = { lastModified: open ? now : c.closesAt, changeFrequency: open ? ("hourly" as const) : ("monthly" as const) };
      return [
        { url: `${base}/c/${c.id}`, priority: open ? 0.8 : 0.5, ...entry },
        ...c.projects.map((p) => ({ url: `${base}/c/${c.id}/p/${p.id}`, priority: open ? 0.5 : 0.3, ...entry })),
      ];
    }),
  ];
}
