"use client";

import { useState } from "react";

/** A one-line shell command with a copy button, set on the board. */
export function CopyCommand({ command, display }: { command: string; display?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  return (
    <div className="flex items-center gap-2 rounded-[9px] border border-board-line bg-black/40 py-1.5 pr-1.5 pl-3.5">
      <span className="shrink-0 font-mono text-[13px] text-accent select-none" aria-hidden>$</span>
      <code className="no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap text-board-text">{display ?? command}</code>
      <button onClick={copy} className="shrink-0 rounded-[6px] bg-board-raised px-2.5 py-1.5 text-[13px] font-bold text-white hover:bg-board-line">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
