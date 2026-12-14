import Link from "next/link";
import { statusLabel } from "@/lib/builds";
import { Flame, Vote } from "./icons";
import { brandFor, TechIcon } from "./TechIcon";

export function BuildStatus({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
      {status === "shipped" ? <Vote size={15} /> : <span className="size-1.5 rounded-full bg-current" />}
      {statusLabel(status)}
    </span>
  );
}

export function TokensBurned({ total, compact }: { total: bigint | null; compact?: boolean }) {
  if (total == null) return null;
  return (
    <span title={`${total.toLocaleString("en-US")} AI tokens reported by the builder`} className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Flame className="text-accent" size={16} />
      {compact ? total.toLocaleString("en-US", { notation: "compact" }) : `${total.toLocaleString("en-US")} ${total === BigInt(1) ? "token" : "tokens"} burned`}
    </span>
  );
}

export function StackLogos({ stack, madeWith, compact }: { stack: string[]; madeWith: string[]; compact?: boolean }) {
  const items = [...new Set([...madeWith, ...stack])];
  if (!items.length) return null;
  return (
    <div className={`flex max-w-full flex-wrap items-center ${compact ? "gap-1" : "gap-x-2 gap-y-1"}`} role="group" aria-label="Tools and tech stack">
      {items.map((name, i) => {
        const tool = madeWith.includes(name);
        const brand = brandFor(name);
        const repeated = brand && items.slice(0, i).some(item => brandFor(item) === brand);
        return (
          <Link key={name} href={`/explore?${tool ? "tool" : "stack"}=${encodeURIComponent(name)}`}
            prefetch={false} aria-label={`Built with ${name}`} title={name}
            className={`inline-flex min-h-8 max-w-full items-center justify-center gap-1 text-[13px] text-board-text no-underline hover:-translate-y-0.5 hover:text-accent ${compact ? "min-w-6" : "min-w-7"} ${i && i === madeWith.length ? "ml-1 border-l border-outline pl-3" : ""}`}>
            <TechIcon name={name} size={compact ? 17 : 21} />
            {(repeated || (!brand && name !== "Codex")) && <span className="truncate">{name}</span>}
          </Link>
        );
      })}
    </div>
  );
}
