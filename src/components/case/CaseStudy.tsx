import Link from "next/link";
import styles from "./CaseStudy.module.css";
import ToTop from "./ToTop";

/**
 * The pieces every case study (/work/*) is built from: the top line, a facts
 * ledger, framed plates, numbered chapters, a strip of steps and the way on.
 */

/** the line across the top, with the way back */
export function CaseTop() {
  return (
    <>
      <ToTop />
    <nav className={styles.top} aria-label="Case study">
      <Link href="/#projects" className={styles.back}>
        <span aria-hidden>←</span> All projects
      </Link>
      <span className={styles.crumb}>Case study</span>
    </nav>
    </>
  );
}

/** the facts, ruled like a ledger; a link gets a ↗ and opens in a new tab */
export function Ledger({ rows }: { rows: { k: string; v: string; href?: string }[] }) {
  return (
    <dl className={styles.ledger}>
      {rows.map((m) => (
        <div key={m.k}>
          <dt>{m.k}</dt>
          <dd>
            {m.href ? (
              <a href={m.href} target="_blank" rel="noopener noreferrer">
                {m.v} <span aria-hidden>↗</span>
              </a>
            ) : (
              m.v
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** a framed picture, captioned like a plate in a book */
export function Plate({
  src,
  alt,
  n,
  caption,
  wide,
}: {
  src: string;
  alt: string;
  n: string;
  caption: string;
  wide?: boolean;
}) {
  return (
    <figure className={`${styles.plate} ${wide ? styles.plateWide : ""} ${styles.reveal}`}>
      <span className={styles.frame}>
        <span className={styles.mat}>
          <span className={styles.print}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} decoding="async" loading={wide ? "eager" : "lazy"} />
          </span>
        </span>
      </span>
      <figcaption>
        <span className={styles.plateNo}>Plate {n}</span>
        {caption}
      </figcaption>
    </figure>
  );
}

/** a numbered chapter: its number and heading in the margin, the text beside */
export function Chapter({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className={styles.chapter} aria-labelledby={`ch-${n}`}>
      <header className={styles.margin}>
        <span className={styles.chNo}>{n}</span>
        <h2 id={`ch-${n}`}>{title}</h2>
      </header>
      <div className={styles.copy}>{children}</div>
    </section>
  );
}

/** a process read left to right (top to bottom on phones), each step joined by a brushed rule */
export function Steps({ steps }: { steps: { t: string; d: string }[] }) {
  return (
    <ol className={`${styles.steps} ${styles.reveal}`}>
      {steps.map((s, i) => (
        <li key={s.t}>
          <span className={styles.stepNo}>{String(i + 1).padStart(2, "0")}</span>
          <strong>{s.t}</strong>
          <span>{s.d}</span>
        </li>
      ))}
    </ol>
  );
}

/** cells of a ruled grid: a short title and a line under it */
export function Cells({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ul className={styles.rules}>
      {items.map((r) => (
        <li key={r.t} className={styles.reveal}>
          <strong>{r.t}</strong>
          <span>{r.d}</span>
        </li>
      ))}
    </ul>
  );
}

/** big numbers with a label and a line each */
export function Figures({ items }: { items: { n: string; u: string; d: string }[] }) {
  return (
    <dl className={styles.figures}>
      {items.map((f) => (
        <div key={f.u} className={styles.reveal}>
          <dt>
            <span className={styles.figN}>{f.n}</span>
            <span className={styles.figU}>{f.u}</span>
          </dt>
          <dd>{f.d}</dd>
        </div>
      ))}
    </dl>
  );
}

type Way = { label: string; href: string; out?: boolean };

/** the close: an ink painting if given, a line, then the ways on (the first is the dark one) */
export function CaseEnd({ line, ways, art }: { line: string; ways: Way[]; art?: React.ReactNode }) {
  return (
    <footer className={styles.end}>
      {art}
      <p className={styles.endLine}>{line}</p>
      <div className={styles.endLinks}>
        {ways.map((w, i) => {
          const cls = `${styles.btn} ${i === 0 ? styles.btnDark : ""}`;
          return w.out ? (
            <a key={w.label} className={cls} href={w.href} target="_blank" rel="noopener noreferrer">
              {w.label} <span aria-hidden>↗</span>
            </a>
          ) : (
            <Link key={w.label} className={cls} href={w.href}>
              {w.href.startsWith("/#projects") && <span aria-hidden>←</span>} {w.label}{" "}
              {!w.href.startsWith("/#projects") && <span aria-hidden>→</span>}
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
