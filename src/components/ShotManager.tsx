"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { coverShot, deleteShot } from "@/app/build-actions";
import { MAX_SHOTS } from "@/lib/builds";
import { useApp } from "./AppContext";

type Shot = { id: string; url: string; caption: string | null };

export function ShotManager({ buildId, shots }: { buildId: string; shots: Shot[] }) {
  const router = useRouter();
  const { toast } = useApp();
  const [busy, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const body = new FormData();
    for (const f of Array.from(files).slice(0, MAX_SHOTS - shots.length)) body.append("file", f);
    try {
      const res = await fetch(`/api/builds/${buildId}/shots`, { method: "POST", body });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) toast(j.error ?? "Upload failed");
      else toast(j.shots.length === 1 ? "Screenshot added" : `${j.shots.length} screenshots added`);
    } catch {
      toast("Upload failed");
    }
    setUploading(false);
    if (file.current) file.current.value = "";
    router.refresh();
  };

  const act = (fn: () => Promise<{ error?: string }>, ok: string) =>
    start(async () => {
      const r = await fn();
      toast(r.error ?? ok);
    });

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
        {shots.map((s, i) => (
          <figure key={s.id} className="group relative m-0 overflow-hidden rounded-lg border border-border bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.url} alt={s.caption ?? ""} className="aspect-[16/10] w-full object-cover object-top" />
            {i === 0 && <span className="absolute top-1.5 left-1.5 rounded bg-ink/80 px-1.5 py-px text-[11px] font-semibold text-white">Cover</span>}
            <div className="flex gap-2 px-2 py-1.5 text-[13px]">
              {i > 0 && (
                <button type="button" disabled={busy} onClick={() => act(() => coverShot(s.id), "Cover updated")} className="p-0 text-muted-2 underline hover:text-foreground">
                  Make cover
                </button>
              )}
              <button type="button" disabled={busy} onClick={() => act(() => deleteShot(s.id), "Screenshot removed")} className="ml-auto p-0 text-urgent underline">
                Remove
              </button>
            </div>
          </figure>
        ))}
        {shots.length < MAX_SHOTS && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => file.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              upload(e.dataTransfer.files);
            }}
            className="grid aspect-[16/10] min-h-[94px] place-items-center rounded-lg border-2 border-dashed border-dash bg-card px-3 text-center text-sm text-muted-2 hover:border-foreground hover:text-link"
          >
            {uploading ? "Uploading…" : "+ Add screenshots"}
          </button>
        )}
      </div>
      <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(e) => upload(e.target.files)} />
      <p className="m-0 mt-2 text-[13px] text-muted-3">PNG, JPG, WebP or GIF · up to 4 MB each · {MAX_SHOTS} per build. Or let Claude upload them for you.</p>
    </div>
  );
}
