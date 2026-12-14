import { brandFor, TechIcon } from "./TechIcon";
import { Mark } from "./Logo";
import styles from "./Cover.module.css";

// Each illustrated edition belongs to a specific demo project, never a project with a similar name.
const editions = new Map([
  ["mara/moodring", "ring"],
  ["devonk/envy", "terrain"],
  ["lenhart/Pixel weather", "sunset"],
  ["nadia/Recipe remixer", "tomato"],
  ["yuki/tabnap", "moon"],
  ["priya/Standup bot", "bot"],
]);

type Props = { src: string | null; title: string; handle: string; partner?: string; className?: string; stack?: string[]; personal?: boolean; book?: boolean };

export function Cover({ src, title, handle, partner, className = "", stack = [], personal = false, book }: Props) {
  const edition = !src && editions.get(`${handle}/${title}`);
  const technology = stack.find(brandFor) ?? "";
  const palette = Array.from(title).reduce((sum, c) => sum * 31 + c.charCodeAt(0) >>> 0, 0) % 4;
  return (
    <span
      className={`${styles.cover} ${book ? styles.book : styles.tile} ${edition ? styles[edition] : src === "/buildshelf-home.webp" ? styles.amber : styles["print" + palette]} ${className}`}
      aria-hidden
    >
      {edition ? <span className={styles.art} /> : src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" draggable={false} loading="lazy" />
      ) : (
        <span className={styles.program}>
          <TechIcon name={technology} monochrome />
          <svg viewBox="0 0 120 48" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="4">
            <path opacity=".5" d="M4 3h12m6 0h18m6 0h13M16 19h22m6 0h11m12 0h18M16 35h8m7 0h18m6 0h15M4 44h7" />
            <path d="M4 11h29m6 0h13m7 0h17M25 27h19m7 0h32m7 0h12" />
          </svg>
        </span>
      )}
      {book && (
        <span className={styles.label}>
          <b className={title.length > 16 ? styles.long : undefined}>{title}</b>
          {!personal && (
            <span className={styles.byline}>
              <TechIcon name={technology} monochrome />
              <span>@{handle}{partner && ` & @${partner}`}</span>
            </span>
          )}
          {personal && src === "/buildshelf-home.webp" && <Mark />}
        </span>
      )}
    </span>
  );
}
