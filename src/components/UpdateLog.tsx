"use client";

import { useState, useTransition } from "react";
import { addBuildUpdate, deleteBuildUpdate } from "@/app/build-actions";
import { LIMITS } from "@/lib/builds";
import { dateLabel } from "@/lib/format";
import { useApp } from "./AppContext";
import { Prose } from "./Prose";

type Update = { author: { handle: string } | null; id: string; body: string; createdAt: Date };

/** The progress log. Owners get a composer and delete buttons. */
export function UpdateLog({ buildId, updates, editable, owner }: { buildId: string; updates: Update[]; editable?: boolean; owner?: boolean }) {
  const { toast, user } = useApp();
  const [busy, start] = useTransition();
  const [text, setText] = useState("");

  const post = () =>
    start(async () => {
      const r = await addBuildUpdate(buildId, text);
      if (r.error) return toast(r.error);
      setText("");
      toast("Update logged");
    });

  return (
    <div className="flex flex-col gap-3">
      {editable && (
        <div className="rounded-lg border border-border bg-card p-3">
          <textarea value={text} maxLength={LIMITS.update} onChange={(e) => setText(e.target.value)} placeholder="What changed? e.g. Added dark mode and a share sheet." className="min-h-[72px] w-full resize-y border-0 bg-transparent text-[15px] outline-none" />
          <div className="flex justify-end">
            <button type="button" disabled={busy || !text.trim()} onClick={post} className="rounded-md bg-fill-3 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-outline disabled:opacity-50">
              Log update
            </button>
          </div>
        </div>
      )}
      {updates.length === 0 && !editable && <p className="m-0 text-sm text-muted-3">No updates yet.</p>}
      <ol className="m-0 flex list-none flex-col p-0">
        {updates.map((u, i) => (
          <li key={u.id} className="relative flex gap-3.5 pb-4">
            <div className="flex flex-col items-center">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? "bg-accent" : "bg-outline"}`} />
              {i < updates.length - 1 && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-0.5 flex items-center gap-2 font-mono text-xs text-muted-3">
                {dateLabel(u.createdAt)}
                {u.author && <span className="truncate">@{u.author.handle}</span>}
                {editable && (owner || (user && user.handle === u.author?.handle)) && (
                  <button type="button" disabled={busy} onClick={() => start(async () => toast((await deleteBuildUpdate(u.id)).error ?? "Removed"))} className="ml-auto p-0 font-sans text-xs text-muted-3 underline hover:text-urgent">
                    Delete
                  </button>
                )}
              </div>
              <Prose text={u.body} className="text-[15px]" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
