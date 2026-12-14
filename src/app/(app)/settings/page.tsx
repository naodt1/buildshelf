import { LoginPrompt } from "@/components/LoginPrompt";
import { PageHeader } from "@/components/PageHeader";
import { Settings } from "@/components/Settings";
import { getUser } from "@/lib/auth";
import { githubConfigured, mockMode } from "@/lib/github";

export const metadata = { title: "Settings", robots: { index: false, follow: false } };

export default async function SettingsPage() {
  const u = await getUser();
  if (!u) return <LoginPrompt title="Settings" reason="Log in to manage your account." />;
  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader title="Settings" />
      <Settings
        me={{ handle: u.handle, bio: u.bio ?? "", email: u.email, hasPassword: !!u.passwordHash, github: u.githubLogin }}
        githubAvailable={githubConfigured() || mockMode()}
      />
    </div>
  );
}
