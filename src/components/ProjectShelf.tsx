"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import type { BuildCardData } from "@/lib/build-queries";
import { Cover } from "./Cover";
import { ChevronRight } from "./icons";
import styles from "./Shelf.module.css";

type Book = Pick<BuildCardData, "id" | "title" | "handle" | "cover" | "tagline" | "stack" | "partner">;

export function ProjectShelf({ books }: { books: Book[] }) {
  const [index, setIndex] = useState(0);
  const [browsing, setBrowsing] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const count = books.length;
  if (!count) return null;
  const move = (delta: number) => {
    setBrowsing(true);
    setIndex(current => (current + delta + count) % count);
  };
  const center = index % count;
  // Limit the display to the current spread. Keep DOM order in reading order across wraparound.
  const length = Math.min(count, 5);
  const visible = Array.from({ length }, (_, i) => books[(center + i - Math.floor(length / 2) + count) % count]);

  return (
    <section
      className={styles.shelf}
      aria-label="Community builds"
      aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
        if (e.target instanceof HTMLAnchorElement) e.currentTarget.querySelector("button")?.focus({ preventScroll: true });
      }}
      onTouchStart={e => {
        const t = e.touches[0];
        start.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={e => {
        if (!start.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.current.x;
        const dy = t.clientY - start.current.y;
        if (Math.abs(dx) > Math.max(34, Math.abs(dy))) move(dx < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <div className={styles.stage} data-browsing={browsing}>
        <div className={styles.plank} aria-hidden />
        {visible.map((b, i) => {
          const slot = i - (length - 1) / 2;
          return (
            <Link
              key={b.id}
              href={`/b/${b.id}`}
              aria-label={`${b.title} by @${b.handle}${b.partner ? " & @" + b.partner.handle : ""}${b.tagline ? ". " + b.tagline : ""}`}
              draggable={false}
              className={styles.volume}
              data-distance={Math.abs(slot)}
              style={{ "--slot": slot, "--delay": `${i * 75}ms` } as CSSProperties}
            >
              <span className={styles.binding}>
                <span className={styles.face}><Cover stack={b.stack} src={b.cover} title={b.title} handle={b.handle} partner={b.partner?.handle} book /></span>
              </span>
            </Link>
          );
        })}
      </div>
      {count > 1 && (
        <div className={styles.controls}>
          <button type="button" className={styles.back} aria-label="Previous build" onClick={() => move(-1)}>
            <ChevronRight className="rotate-180" size={20} />
          </button>
          <div className={styles.pages}>
            {books.map((b, i) => (
              <button type="button" key={b.id} aria-label={`Show ${b.title}`} aria-pressed={i === center} onClick={() => move(i - center)} />
            ))}
          </div>
          <button type="button" className={styles.forward} aria-label="Next build" onClick={() => move(1)}>
            <ChevronRight size={20} />
          </button>
          <span className="sr-only" aria-live="polite">{books[center].title} by @{books[center].handle}, {center + 1} of {count}</span>
        </div>
      )}
    </section>
  );
}
