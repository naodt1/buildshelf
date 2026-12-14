"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ChevronRight, Close, Expand } from "./icons";

type Shot = { id: string; url: string; caption: string | null };

export function Gallery({ shots, title }: { shots: Shot[]; title: string }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const current = Math.min(index, shots.length - 1);
  const shot = shots[current];
  if (!shot) return null;
  const move = (delta: number) => setIndex((current + delta + shots.length) % shots.length);
  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  };

  const control = "grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-card text-white hover:border-accent hover:text-accent active:scale-95";
  const arrows = shots.length > 1 && (
    <div className="flex items-center gap-2">
      <button type="button" className={control} aria-label="Previous screenshot" onClick={() => move(-1)}><ChevronRight className="rotate-180" /></button>
      <button type="button" className={control} aria-label="Next screenshot" onClick={() => move(1)}><ChevronRight /></button>
    </div>
  );

  return (
    <section
      aria-label="Screenshots"
      onKeyDown={keys}
      onTouchStart={e => { start.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (start.current === null) return;
        const delta = e.changedTouches[0].clientX - start.current;
        if (Math.abs(delta) > 48) move(delta > 0 ? -1 : 1);
        start.current = null;
      }}
    >
      <div className="overflow-hidden rounded-[16px] border border-white/10 bg-[#151516]">
        <button type="button" className="group relative block w-full cursor-zoom-in bg-black/30 focus-visible:outline-offset-[-3px]"
          onClick={() => dialog.current?.showModal()} aria-label="Open screenshot full size">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={shot.id} src={shot.url} alt={shot.caption || title} className="aspect-[1.7] max-h-[60svh] w-full object-contain" />
          <span className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-lg border border-white/15 bg-black/75 text-white transition-colors group-hover:bg-accent group-hover:text-ink">
            <Expand size={17} />
          </span>
        </button>
        {(shot.caption || shots.length > 1) && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 py-2 pr-3 pl-4">
            <div className="flex min-w-0 items-center gap-3 text-sm text-muted" aria-live="polite">
              {shots.length > 1 && <span className="tabular shrink-0 text-muted-3">{current + 1} / {shots.length}</span>}
              {shot.caption && <span className="break-words [overflow-wrap:anywhere]">{shot.caption}</span>}
            </div>
            {arrows}
          </div>
        )}
      </div>
      {shots.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {shots.map((s, i) => (
            <button type="button" key={s.id} aria-label={`Screenshot ${i + 1}`} aria-pressed={current === i}
              onClick={() => setIndex(i)}
              className="w-[76px] overflow-hidden rounded-lg border-2 border-outline bg-card opacity-60 hover:opacity-100 aria-pressed:border-accent aria-pressed:opacity-100 sm:w-[90px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.url} alt="" className="aspect-[1.7] w-full object-cover object-top" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label="Full-size screenshot" className="fixed inset-0 m-auto max-h-none max-w-none bg-transparent p-0 text-white backdrop:bg-black/95"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="flex items-center justify-between gap-4 py-3">
          <span className="min-w-0 truncate text-sm">{shot.caption || title}</span>
          <button type="button" className={control} aria-label="Close screenshot" onClick={() => dialog.current?.close()}><Close /></button>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} className="block cursor-zoom-out" aria-label="Exit full size">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot.url} alt={shot.caption || title} className="h-[calc(100dvh-144px)] w-[94vw] object-contain" />
        </button>
        <div className="flex justify-center py-3">{arrows}</div>
      </dialog>
    </section>
  );
}
