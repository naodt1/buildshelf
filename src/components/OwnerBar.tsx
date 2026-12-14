"use client";

import Link from "next/link";
import { useTransition } from "react";
import { setVisibility } from "@/app/build-actions";
import { useApp } from "./AppContext";
import { Globe, Lock } from "./icons";

export function OwnerBar({ id, visibility, owner, shared }: { id: string; visibility: string; owner: boolean; shared: boolean }) {
  const { toast } = useApp();
  const [busy, start] = useTransition();
  const pub = visibility === "public";
  const flip = () =>
    start(async () => {
      const r = await setVisibility(id, pub ? "private" : "public");
      toast(r.error ?? (pub ? "Now private" : "Published to Explore"));
    });
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2.5 rounded-[10px] border border-board-line bg-board-raised px-4 py-2.5 text-sm text-board-text">
      <span className="flex items-center gap-1.5 font-semibold text-white">
        {pub ? <Globe size={14} /> : <Lock size={14} />}
        {pub ? "Public" : shared ? "Private · Cofounders only" : "Private · Only you"}
      </span>
      <div className="ml-auto flex items-center gap-2">
        {owner && <button disabled={busy} onClick={flip} className={`rounded-md px-3 py-1.5 font-semibold ${pub ? "border border-board-line text-white hover:border-board-text" : "bg-accent font-bold text-ink hover:bg-accent-hover"}`}>
          {pub ? "Make private" : "Publish"}
        </button>}
        <Link href={`/shelf/${id}`} className="rounded-md border border-board-line px-3 py-1.5 font-semibold text-white no-underline hover:border-board-text hover:text-white">
          Edit
        </Link>
      </div>
    </div>
  );
}
