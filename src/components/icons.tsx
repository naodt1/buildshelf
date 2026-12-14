type P = { size?: number; className?: string };
const stroke = (size = 16, sw = 1.5) => ({
  width: size,
  height: size,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: sw,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const Flame = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M8 1.5c.5 2.5 3.5 4 3.5 7.5a3.5 3.5 0 0 1-7 0c0-1.5.7-2.5 1.5-3.2.2 1.2.8 1.9 1.5 2.2C7 6 7 3.8 8 1.5Z" /></svg>
);
export const Plus = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M8 2v12M2 8h12" /></svg>
);
export const Clock = ({ size, className }: P) => (
  <svg {...stroke(size, size && size < 16 ? 1.6 : 1.5)} className={className}><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" /></svg>
);
export const Trophy = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M5 2.5h6v3a3 3 0 0 1-6 0v-3ZM5 4H2.5a2 2 0 0 0 2.5 2M11 4h2.5a2 2 0 0 1-2.5 2M8 8.5V11M5.5 13.5h5L10 11H6l-.5 2.5Z" /></svg>
);
export const Grid = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}>
    <rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" />
    <rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" />
  </svg>
);
export const Info = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><circle cx="8" cy="8" r="6" /><path d="M8 7.5V11M8 5h.01" /></svg>
);
export const ArrowUp = ({ size, className }: P) => (
  <svg {...stroke(size, 1.6)} className={className}><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
);
export const ChevronUp = ({ size, className }: P) => (
  <svg {...stroke(size, 1.8)} className={className}><path d="M3.5 10 8 5l4.5 5" /></svg>
);
export const LinkIcon = ({ size, className }: P) => (
  <svg {...stroke(size, 1.6)} className={className}><path d="M6.5 9.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.8.8M9.5 6.5a3 3 0 0 0-4.2 0L3 8.8a3 3 0 0 0 4.2 4.2l.8-.8" /></svg>
);
export const GitHubMark = ({ size = 16, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
    <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
  </svg>
);
export const Shelf = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M2 13.5h12M3.5 13.5V4h2.5v9.5M6 13.5V2.5h2.5v11M9.5 13.3l1.6-8.8 2.4.5-1.6 8.6" /></svg>
);
export const Compass = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><circle cx="8" cy="8" r="6" /><path d="m10.5 5.5-1.6 3.4-3.4 1.6 1.6-3.4 3.4-1.6Z" /></svg>
);
export const Plug = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M6 2v3M10 2v3M4.5 5h7v2.5a3.5 3.5 0 0 1-7 0V5ZM8 11v3" /></svg>
);
export const Lock = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
);
export const Globe = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2c1.7 1.8 2.5 3.8 2.5 6S9.7 12.2 8 14c-1.7-1.8-2.5-3.8-2.5-6S6.3 3.8 8 2Z" /></svg>
);
export const Vote = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M3 9.5 6.5 13 13 4" /></svg>
);
export const External = ({ size, className }: P) => (
  <svg {...stroke(size, 1.6)} className={className}><path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" /></svg>
);

export const ArrowRight = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M2 8h12M9 3l5 5-5 5" /></svg>
);
export const ChevronRight = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>
);

export const Expand = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4" /></svg>
);
export const Close = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="m3 3 10 10M13 3 3 13" /></svg>
);

export const Terminal = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="m2 3 5 5-5 5m6.5 0H14" /></svg>
);
export const Monitor = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><rect x="1.25" y="2" width="13.5" height="9.5" rx="1.5" /><path d="M8 11.5V14m-3 0h6" /></svg>
);
export const Copy = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><rect x="5.5" y="5.5" width="9" height="9" rx="1.5" /><path d="M10.5 3V2.5a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1H3" /></svg>
);
export const Search = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><circle cx="7" cy="7" r="5.3" /><path d="m11 11 3.5 3.5" /></svg>
);
export const SignOut = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><path d="M6.5 2H2v12h4.5M6 8h8m-3-3 3 3-3 3" /></svg>
);

export const Gear = ({ size, className }: P) => (
  <svg {...stroke(size)} className={className}><circle cx="8" cy="8" r="2.2" /><path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M3.4 12.6l1.3-1.3M11.3 4.7l1.3-1.3" /></svg>
);

export const People = ({ size, className }: P) => (
  <svg {...stroke(size, 1.4)} className={className}>
    <circle cx="6" cy="5" r="2.7" /><path d="M1 14v-1a4 4 0 0 1 4-3h2a4 4 0 0 1 4 3v1M11 2.5a2.7 2.7 0 0 1 0 5.1M12 10a4 4 0 0 1 3 4" />
  </svg>
);
