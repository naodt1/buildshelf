import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Bookshelf } from "@/components/Bookshelf";
import { ShareButton } from "@/components/ShareButton";
import { getUser } from "@/lib/auth";
import { getProfile } from "@/lib/build-queries";

export async function generateMetadata({ params }: PageProps<"/u/[handle]">): Promise<Metadata> {
  const p = await getProfile((await params).handle, null);
  if (!p) return { title: "Not found" };
  const n = p.builds.length;
  return {
    title: `@${p.user.handle}'s shelf`,
    description: p.user.bio ?? `${n} ${n === 1 ? "thing" : "things"} @${p.user.handle} built with AI, with screenshots and the stack behind each.`,
    alternates: { canonical: `/u/${p.user.handle}` },
  };
}

export default async function ProfilePage({ params }: PageProps<"/u/[handle]">) {
  const viewer = await getUser();
  const p = await getProfile((await params).handle, viewer?.id ?? null);
  if (!p) notFound();
  const { user, builds, own } = p;
  const shipped = builds.filter(b => b.status === "shipped").length;
  const hidden = builds.filter(b => b.visibility !== "public").length;
  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b border-border pt-2 pb-7 sm:gap-5 sm:pt-4 sm:pb-9">
        <Avatar handle={user.handle} url={user.avatarUrl} size={68} className="max-sm:!size-12 max-sm:!text-xl" />
        <div className="min-w-0 flex-1 basis-[120px]">
          <h1 className="display text-[clamp(27px,4vw,42px)] [overflow-wrap:anywhere]">@{user.handle}&apos;s shelf</h1>
          {user.bio && <p className="mt-2 max-w-[52ch] text-muted [overflow-wrap:anywhere]">{user.bio}</p>}
          <p className="tabular mt-2 text-[15px] text-board-muted">
            {builds.length} {builds.length === 1 ? "build" : "builds"}{shipped > 0 && <> · {shipped} shipped</>}
            {hidden > 0 && <> · {hidden} private</>}
          </p>
        </div>
        <div className="flex items-center gap-2 max-sm:ml-auto">
          {own && <Link href="/shelf" className="rounded-[10px] bg-accent px-4 py-[11px] text-[15px] font-semibold text-ink no-underline hover:text-ink">Manage shelf</Link>}
          <span className="hidden sm:block"><ShareButton path={`/u/${user.handle}`} title={`@${user.handle}'s shelf`} dark /></span>
          <span className="sm:hidden"><ShareButton path={`/u/${user.handle}`} title={`@${user.handle}'s shelf`} label="Share shelf" compact /></span>
        </div>
      </header>
      <Bookshelf builds={builds} handle={user.handle} empty={
        <div className="py-24 text-center text-muted-2">
          {own ? <Link href="/shelf/new" className="font-semibold text-accent">Add your first build</Link> : "No public builds yet."}
        </div>
      } />
    </>
  );
}
