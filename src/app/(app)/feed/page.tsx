/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { ArrowUp, ChevronRight, Grid, Vote } from "@/components/icons";
import { ShipTabs } from "@/components/ShipTabs";
import { StartVoteButton } from "@/components/StartVoteButton";
import { BoostedPill, TimePill } from "@/components/TimePill";
import { getUser } from "@/lib/auth";
import { getFeed, type Sort } from "@/lib/queries";

const LABELS: Record<Sort, string> = { hot: "Hot", new: "New", ending: "Ending soon" };

const DESC: Record<Sort, string> = {
  hot: "The side-project campaigns builders are voting on right now. Pick the one each maker should finish.",
  new: "The newest side-project campaigns on Buildshelf. Be one of the first to vote.",
  ending: "Side-project votes closing soon. Get your vote in before the builder commits.",
};

export async function generateMetadata({ searchParams }: PageProps<"/feed">): Promise<Metadata> {
  const raw = (await searchParams).sort;
  const sort: Sort = raw === "new" || raw === "ending" ? raw : "hot";
  const title = sort === "hot" ? "Vote on side projects" : `${LABELS[sort]} side-project votes`;
  const url = sort === "hot" ? "/feed" : `/feed?sort=${sort}`;
  return { title, description: DESC[sort], alternates: { canonical: url }, openGraph: { title, description: DESC[sort], url } };
}

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  const raw = (await searchParams).sort;
  const sort: Sort = raw === "new" || raw === "ending" ? raw : "hot";
  const user = await getUser();
  const items = await getFeed(sort, user?.id ?? null);

  return (
    <div className="mx-auto max-w-[820px]">
      <ShipTabs />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="display m-0 text-[clamp(34px,4vw,48px)]">Ship or skip?</h1>
          <p className="mt-2 text-muted-2">Vote for the project each builder should finish.</p>
        </div>
        <StartVoteButton />
      </div>
      <p className="sr-only">{DESC[sort]}</p>
      <div className="flex gap-6 border-b border-divider">
        {(Object.keys(LABELS) as Sort[]).map((k) => (
          <Link key={k} href={k === "hot" ? "/feed" : `/feed?sort=${k}`} className={`border-b-2 py-2.5 text-sm font-semibold no-underline ${sort === k ? "border-accent text-accent hover:text-accent" : "border-transparent text-muted-2 hover:text-foreground"}`}>
            {LABELS[k]}
          </Link>
        ))}
      </div>
      <div className="divide-y divide-divider">
        {items.length === 0 && <p className="m-0 px-4 py-6 text-center text-sm text-muted-2">No open campaigns yet. Be the first to post.</p>}
        {items.map(b => (
          <Link
            key={b.id}
            href={`/c/${b.id}`}
            className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-5 text-left no-underline hover:text-foreground"
          >
            <span className="flex min-w-0 flex-col gap-1.5">
              <span className="flex flex-wrap items-center gap-3 text-[13px] text-muted-2">
                <Avatar handle={b.handle} url={b.avatarUrl} />
                <span>@{b.handle}</span>
                <TimePill closesAt={b.closesAt} />
                {b.boosted && <BoostedPill />}
              </span>
              <span className="text-lg leading-snug font-semibold tracking-tight transition-colors group-hover:text-accent [overflow-wrap:anywhere]">{b.title}</span>
              <span className="truncate text-sm text-muted-2">{b.thumbs.map(t => t.name).join("  ·  ")}</span>
              <span className="mt-1 flex items-center gap-4 text-[13px] text-muted-2">
                <span title="Votes" className="flex items-center gap-[5px]"><ArrowUp size={14} />{b.total}</span>
                <span title="Projects" className="flex items-center gap-[5px]"><Grid size={14} />{b.count}</span>
                {b.voted && !b.own && <span className="flex items-center gap-1 font-semibold text-link"><Vote size={14} /> Voted</span>}
              </span>
            </span>
            <span className="flex items-center">
              {b.thumbs.filter(t => t.imageUrl).slice(0, 3).map((t, k) => (
                <img key={k} src={t.imageUrl!} alt="" className="-ml-2 hidden size-14 rounded-lg border-2 border-bg object-cover sm:block" />
              ))}
              <ChevronRight className="ml-1 text-muted-3 transition-transform group-hover:translate-x-1 group-hover:text-accent" size={19} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
