import Link from "next/link";
import { Invitation } from "@/components/Cofounder";
import { incomingInvites } from "@/lib/collaboration";
import { Bookshelf } from "@/components/Bookshelf";
import { TechIcon } from "@/components/TechIcon";
import { LoginPrompt } from "@/components/LoginPrompt";
import { Avatar } from "@/components/Avatar";
import { ArrowRight, Plus } from "@/components/icons";
import { BookPreview } from "@/components/BookPreview";
import { getUser } from "@/lib/auth";
import { getMyBuilds } from "@/lib/build-queries";

export const metadata = { title: "My shelf", robots: { index: false, follow: false } };

export default async function ShelfPage({ searchParams }: PageProps<"/shelf">) {
  const user = await getUser();
  if (!user) return <LoginPrompt signup={(await searchParams).signup === "1"} title="My shelf" reason="Log in to see your shelf." />;
  const [builds, invites] = await Promise.all([getMyBuilds(user.id), incomingInvites(user.id)]);
  const pub = builds.filter((b) => b.visibility === "public").length;

  return (
    <>
      <header className="flex flex-wrap items-center gap-4 border-b border-border pt-2 pb-7 sm:gap-5 sm:pt-4 sm:pb-9">
        <Avatar handle={user.handle} url={user.avatarUrl} size={68} className="max-sm:!size-12 max-sm:!text-xl" />
        <div>
          <h1 className="display text-[clamp(27px,4vw,42px)]">My shelf</h1>
          <p className="mt-2 text-sm text-muted-2">{pub} public · {builds.length - pub} private</p>
        </div>
        <Link href={`/u/${user.handle}`} className="ml-auto flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent">
          View profile <ArrowRight />
        </Link>
      </header>
      {invites.map(invite => (
        <Invitation key={invite.id} id={invite.id} handle={invite.build.user.handle} title={invite.build.title} />
      ))}
      <Bookshelf builds={builds} handle={user.handle} manage empty={
        <div className="mt-12 text-center">
          <Link href="/shelf/new" aria-label="Create your first build" className="mx-auto block max-w-[392px]"><BookPreview title="Your first build" stack={[]} handle={user.handle} /></Link>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
            <Link href="/shelf/new" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[15px] font-bold text-ink hover:text-ink"><Plus />Add a build</Link>
            <Link href="/connect" className="inline-flex items-center gap-2 text-[15px] font-semibold hover:text-accent"><TechIcon name="Claude" size={18} />Connect Claude</Link>
          </div>
        </div>
      } />
    </>
  );
}
