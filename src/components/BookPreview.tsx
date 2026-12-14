import { Cover } from "./Cover";
import styles from "./Shelf.module.css";

export function BookPreview({ title, stack, handle }: { title: string; stack: string[]; handle: string }) {
  return (
    <div aria-hidden className={styles.preview}>
      <div className={styles.display}>
        <span className={styles.plank} />
        <span className={`${styles.volume} ${styles.spine}`}>
          <span className={styles.binding}>
            <span className={styles.face}><Cover src={null} title={title} stack={stack} handle={handle} book personal /></span>
          </span>
        </span>
      </div>
    </div>
  );
}
