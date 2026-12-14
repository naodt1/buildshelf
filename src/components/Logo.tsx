export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0 fill-accent">
      <rect x="2" y="6" width="6" height="19" rx="1.3" />
      <rect x="10" y="2" width="6" height="23" rx="1.3" />
      <rect x="18" y="5" width="6" height="20" rx="1.3" transform="rotate(-15 18 5)" />
      <rect x="1" y="27" width="30" height="3" rx="1.5" />
    </svg>
  );
}

export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Mark size={size} />
      <span className="text-[22px] leading-none font-extrabold tracking-[-0.04em]">buildshelf</span>
    </span>
  );
}
