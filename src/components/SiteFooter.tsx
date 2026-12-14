import Link from "next/link";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";
import { ArrowUp } from "./icons";

const groups = [
  ["Builds", [["Explore", "/explore"], ["My shelf", "/shelf"], ["Connect Claude", "/connect"]]],
  ["Community", [["Ship or skip", "/feed"], ["Leaderboards", "/leaderboards"], ["My campaigns", "/me"]]],
  ["Buildshelf", [["About", "/about"], ["How it works", "/#how"], ["Privacy", "/privacy"], ["Terms", "/terms"]]],
] as const;

export function SiteFooter({ builders }: { builders: { id: string; handle: string; avatarUrl: string | null }[] }) {
  return (
    <footer className="border-t border-divider bg-[#101011]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="grid gap-8 py-9 md:grid-cols-[1fr_2fr] md:py-12">
          <div className="flex flex-wrap items-center justify-between gap-5 md:flex-col md:items-start md:justify-start">
            <Link href="/" aria-label="Buildshelf home" className="inline-flex"><Logo /></Link>
            {builders.length > 0 && (
              <nav aria-label="Active builders" className="flex pl-1">
                {builders.map(b => (
                  <Link key={b.id} href={`/u/${b.handle}`} aria-label={`@${b.handle}`} title={`@${b.handle}`}
                    className="-ml-1 rounded-full hover:z-10 hover:-translate-y-1 focus-visible:z-10">
                    <Avatar handle={b.handle} url={b.avatarUrl} size={28} ring="#101011" />
                  </Link>
                ))}
              </nav>
            )}
          </div>
          <nav aria-label="Footer" className="grid grid-cols-3 gap-3 text-[13px] sm:gap-6 sm:text-sm">
            {groups.map(([group, links]) => (
              <div key={group} className="flex flex-col items-start">
                <h2 className="mb-2 font-semibold">{group}</h2>
                {links.map(([label, href]) => (
                  <Link key={href} href={href} className="py-1.5 text-muted-2 hover:text-accent">{label}</Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <div className="flex items-center justify-between border-t border-divider py-4 text-sm text-muted-3">
          <span className="flex flex-wrap gap-x-4">
            <span>© {new Date().getFullYear()} Buildshelf</span>
            <Link href="/brand" className="hover:text-accent">Brand kit</Link>
            <Link href="/settings" className="hover:text-accent">Settings</Link>
          </span>
          <a href="#top" className="group flex items-center gap-2 py-2 text-muted-2 hover:text-accent">Back to top <ArrowUp className="transition-transform group-hover:-translate-y-0.5" /></a>
        </div>
      </div>
    </footer>
  );
}
