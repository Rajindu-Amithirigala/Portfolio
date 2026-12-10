import Link from "next/link";
import styles from "./not-found.module.css";

/** a mistyped link lands here: the hero's distant mountains, and a way home */
export default function NotFound() {
  return (
    <main className={styles.page}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.hills} src="/ink/far.webp" alt="" aria-hidden />
      <div className={styles.text}>
        <p className={styles.eyebrow}>404</p>
        <h1 className={styles.title}>Lost in the mist.</h1>
        <p className={styles.note}>This page drifted off somewhere. The rest of the site is still here.</p>
        <Link href="/" className={styles.home}>
          Back to the start <span aria-hidden>↑</span>
        </Link>
      </div>
    </main>
  );
}
