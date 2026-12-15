import KeepCanvas from "@/components/KeepCanvas";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <KeepCanvas />
      <main className={styles.courtyard}>
        <p className={styles.eyebrow}>Portfolio of</p>
        <h1 className={styles.name}>Madushanka Premakumara</h1>
        <p className={styles.role}>
          Software developer. Every chamber of this keep holds a relic —
          and every relic is a <em>project</em>.
        </p>
        <p className={styles.hint}>Scroll to walk · Move your mouse to look</p>
      </main>
    </>
  );
}