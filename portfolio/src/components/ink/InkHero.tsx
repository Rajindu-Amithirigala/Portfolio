"use client";

import { useEffect, useRef, useState } from "react";
import HangingBoards from "./HangingBoards";
import Petals from "./Petals";
import styles from "./InkHero.module.css";

/**
 * Ink-wash hero: layered landscape with mouse parallax (like d-a-d.gr),
 * a cherry-blossom branch from the top-left with swinging boards,
 * drifting mist, falling petals and the name in the middle.
 */
export default function InkHero() {
  const hero = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  // smoothed pointer → CSS vars --mx / --my (-1..1); each layer multiplies by its own depth
  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    const t = setTimeout(() => setReady(true), 60);
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };
    // tilt phones a little too
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      target.x = Math.max(-1, Math.min(1, e.gamma / 25));
      target.y = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("deviceorientation", onTilt);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const loop = () => {
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      el.style.setProperty("--mx", cur.x.toFixed(4));
      el.style.setProperty("--my", cur.y.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return (
    <section ref={hero} id="top" className={`${styles.hero} ${ready ? styles.ready : ""}`}>
      <div className={styles.paper} aria-hidden />

      {/* landscape, split into depth layers from the one painting */}
      <div className={`${styles.layer} ${styles.far}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/far.webp" alt="" className={styles.fill} />
      </div>
      <div className={`${styles.layer} ${styles.sunLayer}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/sun.webp" alt="" className={styles.sun} />
      </div>
      <div className={`${styles.layer} ${styles.birdLayer}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/birds.webp" alt="" className={styles.birds} />
      </div>
      <div className={`${styles.mist} ${styles.mistA}`} aria-hidden />
      <div className={`${styles.layer} ${styles.near}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/near.webp" alt="" className={styles.fill} />
      </div>
      <div className={`${styles.mist} ${styles.mistB}`} aria-hidden />

      {/* name, bottom-left over the open mist */}
      <div className={styles.title}>
        <p className={styles.kicker}>Amithirigala · Software Engineer, Colombo</p>
        <h1 className={styles.name} aria-label="Rajindu Amithirigala">
          {"RAJINDU".split("").map((c, i) => (
            <span key={i} className={styles.char} style={{ animationDelay: `${1.1 + i * 0.07}s` }} aria-hidden>
              <span>{c}</span>
            </span>
          ))}
          <span className={`${styles.char} ${styles.stop}`} style={{ animationDelay: "1.65s" }} aria-hidden>
            <span>.</span>
          </span>
        </h1>
      </div>

      {/* short introduction, top-right over the open sky */}
      <p className={styles.intro}>
        Second-year Software Engineering undergraduate at the University of Westminster (IIT), building practical
        software across the web, machine learning and security.
      </p>

      {/* branch from the top-left corner, with boards hanging from it */}
      <div className={styles.branchWrap}>
        <div className={styles.branch}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ink/branch.webp" alt="" className={styles.branchImg} />
          <HangingBoards />
        </div>
      </div>

      <Petals />

      <a href="#about" className={styles.scroll}>
        Scroll <span />
      </a>
    </section>
  );
}
