import Link from "next/link";
import type { BuildCardData } from "@/lib/build-queries";
import { statusLabel } from "@/lib/builds";
import { agoShort } from "@/lib/format";
import { Avatar } from "./Avatar";
import { StackLogos, TokensBurned } from "./BuildMeta";
import { Cover } from "./Cover";

export function BuildCard({ b, showAuthor = true }: { b: BuildCardData; showAuthor?: boolean }) {
  return (
    <article
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-border bg-card no-underline transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-[3px] hover:border-accent has-focus-visible:border-accent"
    >
      <div className="relative overflow-hidden">
        <Cover stack={b.stack} handle={b.handle} src={b.cover} title={b.title} className="transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.025]" />
      </div>
      <div className="flex flex-1 flex-col px-4 pt-3.5 pb-3">
        <div className="pb-3">
          <Link href={`/b/${b.id}`} className="block truncate text-[16px] leading-snug font-bold tracking-[-0.01em] no-underline after:absolute after:inset-0 hover:text-accent">{b.title}</Link>
          {b.tagline && <div className="mt-0.5 line-clamp-2 [overflow-wrap:anywhere] text-[14px] leading-snug text-muted-2">{b.tagline}</div>}
        </div>
        <div className="relative mt-auto mb-2 flex flex-wrap items-center justify-between gap-2">
          <StackLogos compact stack={b.stack} madeWith={b.madeWith} />
          <TokensBurned total={b.tokensBurned} compact />
        </div>
        <div className="flex items-center gap-2 border-t border-divider pt-2.5 text-[13px] text-muted-3">
          {showAuthor && (b.partner ? [b, b.partner] : [b]).map(person => (
            <Link key={person.handle} href={`/u/${person.handle}`} title={`@${person.handle}`} className="relative flex min-w-0 items-center gap-1.5 font-semibold text-muted no-underline hover:text-accent">
              <Avatar handle={person.handle} url={person.avatarUrl} size={18} />
              <span className="truncate">@{person.handle}</span>
            </Link>
          ))}
          <span>{statusLabel(b.status)}</span>
          <span className="tabular ml-auto shrink-0">{agoShort(b.updatedAt)}</span>
        </div>
      </div>
    </article>
  );
}

export function BuildGrid({ builds, showAuthor = true, empty }: { builds: BuildCardData[]; showAuthor?: boolean; empty?: React.ReactNode }) {
  if (!builds.length) return <>{empty}</>;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,256px),1fr))] gap-x-5 gap-y-6">
      {builds.map((b) => (
        <BuildCard key={b.id} b={b} showAuthor={showAuthor} />
      ))}
    </div>
  );
}
