import { chamberById } from "@/data/chambers";
import styles from "./ChamberPanel.module.css";

/**
 * HTML panel for the chamber the visitor is standing in.
 * All text is real DOM — readable, selectable, screen-reader
 * friendly — while the 3D scene stays decorative behind it.
 */
export default function ChamberPanel({ chamberId }: { chamberId: string }) {
  const chamber = chamberById(chamberId);
  if (!chamber) return null;

  return (
    <aside
      className={styles.panel}
      style={{ "--chamber-accent": chamber.accent } as React.CSSProperties}
      aria-live="polite"
    >
      <p className={styles.chamberName}>{chamber.name}</p>
      {chamber.relic && <h2 className={styles.relic}>{chamber.relic}</h2>}
      {chamber.project && <p className={styles.project}>{chamber.project}</p>}
      <p className={styles.tagline}>{chamber.tagline}</p>
      <p className={styles.description}>{chamber.description}</p>
      {chamber.stack.length > 0 && (
        <ul className={styles.stack}>
          {chamber.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      )}
    </aside>
  );
}