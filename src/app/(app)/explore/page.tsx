import type { Metadata } from "next";
import Form from "next/form";
import { ArrowRight, Close, Search } from "@/components/icons";
import Link from "next/link";
import { BuildGrid } from "@/components/BuildCard";
import { TechIcon } from "@/components/TechIcon";
import { getExplore, getToolCounts } from "@/lib/build-queries";
import { isStatus, STATUSES, STATUS_LABEL } from "@/lib/builds";

const one = (v: string | string[] | undefined) => typeof v === "string" ? v : undefined;

function filterPath(tool?: string, stack?: string, status?: string, query?: string, page = 1) {
  const q = new URLSearchParams();
  if (tool) q.set("tool", tool);
  if (stack) q.set("stack", stack);
  if (status) q.set("status", status);
  if (query) q.set("q", query);
  if (page > 1) q.set("page", String(page));
  return `/explore${q.size ? "?" + q : ""}`;
}

export async function generateMetadata({ searchParams }: PageProps<"/explore">): Promise<Metadata> {
  const sp = await searchParams;
  const tool = one(sp.tool);
  const stack = one(sp.stack);
  return {
    title: tool || stack ? `Built with ${tool ?? stack}` : "Explore builds",
    description: "Browse coding projects and the tools behind them.",
    alternates: { canonical: filterPath(tool, stack) },
  };
}

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const sp = await searchParams;
  const tool = one(sp.tool);
  const stack = one(sp.stack);
  const status = isStatus(one(sp.status)) ? one(sp.status) : undefined;
  const q = one(sp.q)?.trim().slice(0, 100);
  const page = Math.min(100000, Math.max(1, Math.floor(Number(one(sp.page)) || 1)));
  const size = 24;
  const [results, tools] = await Promise.all([
    getExplore({ tool, stack, status, q, skip: (page - 1) * size, take: size + 1 }), getToolCounts(10),
  ]);
  const builds = results.slice(0, size);
  const more = results.length > size;
  const tab = (on: boolean) => `flex shrink-0 items-center gap-2 border-b-2 py-2 text-sm font-medium no-underline ${on ? "border-accent text-accent hover:text-accent" : "border-transparent text-muted-2 hover:text-white"}`;

  return (
    <>
      <div className="mt-2 mb-7 flex flex-wrap items-center justify-between gap-5">
        <h1 className="display text-[clamp(34px,4vw,48px)] [overflow-wrap:anywhere]">{tool || stack ? `Built with ${tool ?? stack}` : "Explore"}</h1>
        <Form action="/explore" role="search" className="flex h-11 w-full items-center gap-1 rounded-[10px] border border-board-line bg-card pr-3 focus-within:border-accent sm:w-[340px]">
          {tool && <input type="hidden" name="tool" value={tool} />}
          {stack && <input type="hidden" name="stack" value={stack} />}
          {status && <input type="hidden" name="status" value={status} />}
          <button aria-label="Search" className="grid size-10 place-items-center text-muted hover:text-accent"><Search size={17} /></button>
          <input key={q} type="text" name="q" maxLength={100} defaultValue={q} placeholder="Search projects, builders, or tech" aria-label="Search projects, builders, or tech" className="min-w-0 flex-1 text-[15px] outline-none" />
          {q && <Link href={filterPath(tool, stack, status)} aria-label="Clear search" className="grid size-8 place-items-center text-muted-2 hover:text-accent"><Close /></Link>}
        </Form>
      </div>
      <div className="mb-6 flex flex-wrap-reverse items-center justify-between gap-x-6 gap-y-2 border-b border-border">
        <nav className="no-scrollbar flex gap-5 overflow-x-auto" aria-label="Build status">
          <Link href={filterPath(tool, stack, undefined, q)} className={tab(!status)}>All</Link>
          {STATUSES.map(s => (
            <Link key={s} href={filterPath(tool, stack, s, q)} className={tab(status === s)}>{STATUS_LABEL[s]}</Link>
          ))}
        </nav>
        <nav className="no-scrollbar flex min-w-0 gap-4 overflow-x-auto sm:gap-5" aria-label="AI tools">
          <Link href={filterPath(undefined, undefined, status, q)} className={tab(!tool && !stack)}>All tools</Link>
          {tools.map(t => (
            <Link key={t.tool} href={filterPath(t.tool, undefined, status, q)} aria-label={t.tool} title={t.tool} className={tab(tool === t.tool)}>
              <TechIcon name={t.tool} />
            </Link>
          ))}
        </nav>
      </div>
      <BuildGrid builds={builds} empty={
        <p className="py-16 text-center text-muted-2">
          {q || tool || stack || status || page > 1 ? "No matching projects." : "No projects yet."} {Boolean(q || tool || stack || status || page > 1) && <Link href="/explore" className="text-accent">Clear filters</Link>}
        </p>
      } />
      {(more || page > 1) && (
        <nav aria-label="Search pages" className="mt-8 flex justify-between font-semibold">
          {page > 1 && <Link className="flex items-center gap-2" href={filterPath(tool, stack, status, q, page - 1)}><ArrowRight className="rotate-180" /> Previous</Link>}
          {more && <Link className="ml-auto flex items-center gap-2" href={filterPath(tool, stack, status, q, page + 1)}>Next <ArrowRight /></Link>}
        </nav>
      )}
    </>
  );
}
