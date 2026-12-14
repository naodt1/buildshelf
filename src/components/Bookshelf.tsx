import Link from "next/link";
import type { BuildCardData } from "@/lib/build-queries";
import { StackLogos, TokensBurned } from "./BuildMeta";
import { Cover } from "./Cover";
import { Lock } from "./icons";
import { statusLabel } from "@/lib/builds";
import styles from "./Shelf.module.css";

/** Each row shares a ledge. Unlike the home carousel, every project stays in reading order. */
export function Bookshelf({ builds, empty, manage }: { manage?: boolean; builds: BuildCardData[]; empty: React.ReactNode }) {
  if (!builds.length) return <>{empty}</>;
  return (
    <ul className={styles.collection} data-count={Math.min(4, builds.length)} aria-label="All projects">
      {builds.map((b) => (
        <li key={b.id} className={styles.item}>
          <div className={styles.display}>
            <span className={styles.plank} aria-hidden />
            <Link href={`/b/${b.id}`} aria-label={`Open ${b.title}`} title={`${b.title} · ${statusLabel(b.status)}`} className={`${styles.volume} ${styles.spine}`}>
              <span className={styles.binding}>
                <span className={styles.face}><Cover src={b.cover} title={b.title} handle={b.handle} stack={b.stack} book personal /></span>
              </span>
            </Link>
          </div>
          <div className={styles.info}>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {b.visibility !== "public" && <span className="inline-flex items-center gap-1 text-xs text-muted"><Lock size={14} /> Private</span>}
              <StackLogos stack={b.stack} madeWith={b.madeWith} />
              <TokensBurned total={b.tokensBurned} compact />
            </div>
            {(b.tagline || b.title.length > 16) && <Link href={`/b/${b.id}`} className="mt-1.5 line-clamp-2 text-sm leading-snug text-pretty text-muted-2 no-underline hover:text-accent">
              {b.title.length > 16 ? b.title : b.tagline}
            </Link>}
            {manage && <Link href={`/shelf/${b.id}`} aria-label={`Edit ${b.title}`} className="mt-2 py-1 text-sm font-semibold text-accent hover:underline">Edit build</Link>}
          </div>
        </li>
      ))}
    </ul>
  );
}
