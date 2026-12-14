import { LoginPrompt } from "@/components/LoginPrompt";
import { ShipTabs } from "@/components/ShipTabs";
import { MyProjects } from "@/components/MyProjects";
import { getUser } from "@/lib/auth";
import { getMyCampaigns } from "@/lib/queries";
import { boostAvailable } from "@/lib/stripe";

export const metadata = { title: "My campaigns", robots: { index: false, follow: false } };

export default async function MePage({ searchParams }: PageProps<"/me">) {
  const user = await getUser();
  if (!user) return <LoginPrompt title="My campaigns" reason="Log in to see your vote campaigns." />;
  const campaigns = await getMyCampaigns(user.id);
  const sel = (await searchParams).c;
  return (
    <div className="mx-auto max-w-[820px]">
      <ShipTabs />
      <MyProjects campaigns={campaigns} selectedId={typeof sel === "string" ? sel : undefined} boostEnabled={boostAvailable()} />
    </div>
  );
}
