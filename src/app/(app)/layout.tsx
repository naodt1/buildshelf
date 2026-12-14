import { AppShell } from "@/components/AppShell";
import { getUser, publicUser } from "@/lib/auth";
import { githubConfigured, mockMode } from "@/lib/github";
import { getActiveBuilders } from "@/lib/build-queries";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, topBuilders] = await Promise.all([getUser(), getActiveBuilders()]);
  return (
    <AppShell user={publicUser(user)} topBuilders={topBuilders} githubMock={mockMode()} githubEnabled={githubConfigured() || mockMode()}>
      {children}
    </AppShell>
  );
}
