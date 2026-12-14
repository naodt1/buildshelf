import { ConnectPanel } from "@/components/ConnectPanel";
import { Mark } from "@/components/Logo";
import { TechIcon } from "@/components/TechIcon";
import { getUser } from "@/lib/auth";
import { getTokens } from "@/lib/build-queries";
import { requestOrigin } from "@/lib/origin";

export const metadata = {
  title: "Connect Claude",
  description: "Save projects directly to your shelf from Claude Code or Claude Desktop.",
  alternates: { canonical: "/connect" },
};

export default async function ConnectPage() {
  const user = await getUser();
  const [tokens, origin] = await Promise.all([user ? getTokens(user.id) : [], requestOrigin()]);
  return (
    <div className="mx-auto max-w-[760px] sm:pt-5">
      <header className="mb-6 flex flex-col-reverse gap-5 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="display text-[clamp(34px,4.2vw,48px)]">Connect Claude</h1>
          <p className="mt-2.5 text-pretty text-muted-2 sm:text-[17px]">Save projects and screenshots to your shelf.</p>
        </div>
        <div aria-hidden className="flex items-center gap-3 max-sm:[&>svg]:size-8">
          <TechIcon name="Claude" size={44} />
          <svg viewBox="0 0 98 18" className="!w-20 sm:!w-24">
            <path d="M2 9H96" stroke="#69686a" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
            <circle className="connection-signal" cx="47" cy="9" r="3.5" fill="var(--color-accent)" />
          </svg>
          <Mark size={44} />
        </div>
      </header>
      <ConnectPanel key={user?.id ?? "guest"} origin={origin} tokens={tokens} />
    </div>
  );
}
