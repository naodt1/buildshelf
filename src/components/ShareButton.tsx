"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "./AppContext";
import { LinkIcon } from "./icons";

/** Copies a share link (or opens the native share sheet on touch devices). */
export function ShareButton({ path, title, compact, label, dark }: { path: string; title?: string; compact?: boolean; label?: string; dark?: boolean }) {
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const share = async () => {
    const url = window.location.origin + path;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ url, title });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    const done = () => {
      setCopied(true);
      toast("Link copied");
      clearTimeout(t.current);
      t.current = setTimeout(() => setCopied(false), 2000);
    };
    try {
      await navigator.clipboard.writeText(url);
      done();
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  if (compact)
    return (
      <button
        onClick={share}
        aria-label={label ?? "Share"}
        title={copied ? "Copied" : (label ?? "Share")}
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border bg-card hover:border-foreground hover:text-link ${copied ? "border-accent-edge text-link" : "border-outline text-muted-2"}`}
      >
        <LinkIcon size={14} />
      </button>
    );

  return (
    <button
      onClick={share}
      className={
        dark
          ? "flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-board-line bg-card px-4 text-[15px] font-semibold text-white hover:border-accent hover:text-accent active:scale-95"
          : "flex shrink-0 items-center gap-1.5 rounded-md border border-outline bg-card px-3 py-1.5 text-sm font-semibold hover:border-foreground"
      }
    >
      <LinkIcon size={14} />
      {copied ? "Copied" : "Share"}
    </button>
  );
}
