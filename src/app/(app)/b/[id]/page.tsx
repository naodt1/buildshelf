import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/components/Avatar";
import { Cover } from "@/components/Cover";
import { Gallery } from "@/components/Gallery";
import { ArrowRight, External, GitHubMark, LinkIcon } from "@/components/icons";
import { OwnerBar } from "@/components/OwnerBar";
import { Prose } from "@/components/Prose";
import { ShareButton } from "@/components/ShareButton";
import { BuildStatus, StackLogos, TokensBurned } from "@/components/BuildMeta";
import { UpdateLog } from "@/components/UpdateLog";
import { getUser } from "@/lib/auth";
import { getBuild, previewCover } from "@/lib/build-queries";
import { dateLabel } from "@/lib/format";

const load = cache(async (id: string) => getBuild(id, (await getUser())?.id ?? null));

export async function generateMetadata({ params }: PageProps<"/b/[id]">): Promise<Metadata> {
  const b = await load((await params).id);
  if (!b) return { title: "Not found", robots: { index: false } };
  const byline = b.partner ? `@${b.user.handle} & @${b.partner.handle}` : `@${b.user.handle}`;
  const description = b.tagline ?? `${b.title} by ${byline}${b.madeWith.length ? `, built with ${b.madeWith.join(", ")}` : ""}.`;
  return {
    title: `${b.title} by ${byline}`,
    description,
    alternates: { canonical: `/b/${b.id}` },
    openGraph: { title: b.title, description, type: "article", url: `/b/${b.id}` },
    twitter: { title: b.title, description },
    robots: b.visibility === "public" ? undefined : { index: false, follow: false },
  };
}

export default async function BuildPage({ params }: PageProps<"/b/[id]">) {
  const b = await load((await params).id);
  if (!b) notFound();

  const builders = b.partner ? [b.user, b.partner] : [b.user];
  const cover = previewCover(b.title, b.shots[0]?.url);
  const shots = cover && cover !== b.shots[0]?.url
    ? [{ id: "homepage", url: cover, caption: "Homepage" }, ...b.shots]
    : b.shots;
  const links = [
    b.liveUrl && { href: b.liveUrl, label: "Open live", icon: <External size={14} />, primary: true },
    b.artifactUrl && { href: b.artifactUrl, label: "Artifact", icon: <LinkIcon size={14} /> },
    b.repoUrl && { href: b.repoUrl, label: "Source", icon: <GitHubMark size={14} /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode; primary?: boolean }[];

  return (
    <article className="mx-auto max-w-[1080px] pt-1 md:pt-3">
      {b.canEdit && <OwnerBar id={b.id} visibility={b.visibility} owner={b.own} shared={!!b.partner} />}
      <header className="mb-5">
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-3">
          {builders.map(person => (
            <Link key={person.handle} href={`/u/${person.handle}`} className="flex min-w-0 items-center gap-2 font-semibold text-board-text no-underline hover:text-accent">
              <Avatar handle={person.handle} url={person.avatarUrl} size={27} /><span className="truncate">@{person.handle}</span>
            </Link>
          ))}
          <span aria-hidden>·</span>
          <time dateTime={b.updatedAt.toISOString()}>{dateLabel(b.updatedAt)}</time>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-5">
          <div className="min-w-0 flex-1 basis-[370px]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="display text-[clamp(36px,5vw,58px)] [overflow-wrap:anywhere]">{b.title}</h1>
              <BuildStatus status={b.status} />
            </div>
            {b.tagline && <p className="mt-2 max-w-[54ch] text-[17px] leading-snug text-pretty text-muted [overflow-wrap:anywhere] sm:text-[19px]">{b.tagline}</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener nofollow ugc"
                className={`flex h-11 items-center gap-2 rounded-[10px] px-4 text-[15px] font-semibold no-underline hover:-translate-y-0.5 active:scale-95 ${l.primary ? "bg-accent text-ink hover:bg-accent-hover hover:text-ink" : "border border-board-line bg-card text-white hover:border-accent hover:text-accent"}`}>
                {l.icon}{l.label}
              </a>
            ))}
            <ShareButton path={`/b/${b.id}`} title={b.title} dark />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <StackLogos stack={b.stack} madeWith={b.madeWith} />
          <TokensBurned total={b.tokensBurned} />
        </div>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0">
          {shots.length ? (
            <Gallery shots={shots} title={b.title} />
          ) : (
            <>
              <Cover stack={b.stack} title={b.title} handle={b.user.handle} src={null} className="rounded-[16px]" />
              {b.canEdit && <Link href={`/shelf/${b.id}`} className="mt-4 inline-block text-sm font-semibold text-accent hover:text-accent-hover">+ Add screenshots</Link>}
            </>
          )}
        </div>
        <aside className="grid min-w-0 gap-7 [overflow-wrap:anywhere]">
          {b.description && (
            <section>
              <h2 className="mb-3 text-xl font-bold tracking-tight">About</h2>
              <Prose text={b.description} className="text-muted" />
            </section>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-y border-border py-5 text-sm [&_dt]:text-muted-3 [&_dd]:text-right">
            <dt>Started</dt><dd>{dateLabel(b.createdAt)}</dd>
            {b.publishedAt && <><dt>Published</dt><dd>{dateLabel(b.publishedAt)}</dd></>}
          </dl>
          <div className="grid gap-4">
            {b.partner && <h2 className="text-xl font-bold tracking-tight">Cofounders</h2>}
            {builders.map(person => (
              <Link key={person.handle} href={`/u/${person.handle}`} className="group flex items-center gap-3 text-[15px] font-semibold no-underline hover:text-accent">
                <Avatar handle={person.handle} url={person.avatarUrl} size={36} />
                <span>@{person.handle}&apos;s shelf</span>
                <ArrowRight size={17} className="ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </aside>
      </div>
      {b.updates.length > 0 && (
        <section className="mt-10 max-w-[700px] border-t border-border pt-7">
          <h2 className="mb-5 text-xl font-bold tracking-tight">Updates</h2>
          <UpdateLog buildId={b.id} updates={b.updates} />
        </section>
      )}
    </article>
  );
}
