import { statusLabel } from "@/lib/builds";

const TAG: Record<string, string> = {
  idea: "bg-card text-muted",
  in_progress: "bg-accent text-ink",
  paused: "bg-fill text-foreground",
  shipped: "bg-ink text-accent",
};

/** A build's status as a hang tag. */
export function StatusPill({ status, className = "" }: { status: string; className?: string }) {
  return (
    <span className={`hang-tag inline-block rounded-[4px] py-[3px] pr-2 text-[11.5px] leading-none font-bold tracking-[.05em] uppercase shadow-[0_1px_2px_rgba(0,0,0,.18)] ${TAG[status] ?? TAG.idea} ${className}`}>
      {statusLabel(status)}
    </span>
  );
}
