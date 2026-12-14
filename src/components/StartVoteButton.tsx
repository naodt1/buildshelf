"use client";

import { Plus } from "./icons";
import { useApp } from "./AppContext";

export function StartVoteButton({ className = "" }: { className?: string }) {
  const { openPost } = useApp();
  return (
    <button onClick={openPost} className={`inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[15px] font-bold whitespace-nowrap text-ink ${className}`}>
      <Plus /> Start a vote
    </button>
  );
}
