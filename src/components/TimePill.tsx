import { isUrgent, timeShort } from "@/lib/format";
import { Clock, Flame } from "./icons";

export function TimePill({ closesAt }: { closesAt: string }) {
  const t = timeShort(closesAt) ?? "closed";
  const urgent = isUrgent(closesAt);
  return (
    <span className={`flex items-center gap-1 text-[13px] ${urgent ? "text-urgent" : "text-muted-2"}`}>
      <Clock size={12} />
      {t}
    </span>
  );
}

export const BoostedPill = () => <span className="inline-flex items-center gap-1 text-[13px] text-accent"><Flame size={14} />Boosted</span>;
