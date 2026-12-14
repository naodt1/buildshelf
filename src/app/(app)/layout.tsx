import { AppShell } from "@/components/AppShell";
import { getUser, publicUser } from "@/lib/auth";
import { githubConfigured, mockMode } from "@/lib/github";
import { db } from "@/lib/db";
import { getActiveBuilders } from "@/lib/build-queries";
import { boostAvailable } from "@/lib/stripe";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, topBuilders] = await Promise.all([getUser(), getActiveBuilders()]);
  const invites = user ? await db.collaboration.count({ where: { userId: user.id, acceptedAt: null } }) : 0;
  return (
    <AppShell invites={invites} user={publicUser(user)} topBuilders={topBuilders} githubMock={mockMode()} githubEnabled={githubConfigured() || mockMode()} boostEnabled={boostAvailable()}>
      {children}
    </AppShell>
  );
}
