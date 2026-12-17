"use client";

import { useEffect, useRef, useState } from "react";
import HangingBoards from "./HangingBoards";
import Petals from "./Petals";
import styles from "./InkHero.module.css";
import { onScreen } from "./onScreen";
import { whenIntroRevealed } from "./intro";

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
    // the intro plays once the preloader starts clearing (or at once without one)
    const unwait = whenIntroRevealed(() => setReady(true));
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      wake();
    };
    // tilt phones a little too. Sensors jitter constantly, so tilt is rounded
    // to steps: a phone held still leaves the layers (and the loop) at rest.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const x = Math.round(Math.max(-1, Math.min(1, e.gamma / 25)) * 40) / 40;
      const y = Math.round(Math.max(-1, Math.min(1, (e.beta - 45) / 25)) * 40) / 40;
      if (x === target.x && y === target.y) return;
      target.x = x;
      target.y = y;
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("deviceorientation", onTilt);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const seen = onScreen(el); // no parallax work while the hero is scrolled away
    // runs only while the layers are still easing towards the pointer, then sleeps
    // until the pointer or the phone moves again
    const loop = () => {
      raf = 0;
      if (!seen.visible) return;
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      const settled = Math.abs(target.x - cur.x) < 0.001 && Math.abs(target.y - cur.y) < 0.001;
      if (settled) {
        cur.x = target.x;
        cur.y = target.y;
      }
      el.style.setProperty("--mx", cur.x.toFixed(4));
      el.style.setProperty("--my", cur.y.toFixed(4));
      if (!settled) raf = requestAnimationFrame(loop);
    };
    function wake() {
      if (!reduce && !raf) raf = requestAnimationFrame(loop);
    }
    return () => {
      seen.stop();
      unwait();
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
        <img
          src="/ink/far.webp"
          alt="Ink wash of distant misty mountains"
          className={styles.fill}
          fetchPriority="high"
        />
      </div>
      <div className={`${styles.layer} ${styles.sunLayer}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/sun.webp" alt="A pale ink sun" className={styles.sun} />
      </div>
      <div className={`${styles.layer} ${styles.birdLayer}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ink/birds.webp" alt="A flock of birds painted in ink" className={styles.birds} />
      </div>
      <div className={`${styles.mist} ${styles.mistA}`} aria-hidden />
      <div className={`${styles.layer} ${styles.near}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/ink/near.webp"
          alt="Ink wash of dark mountains in the mist"
          className={styles.fill}
          fetchPriority="high"
        />
      </div>
      <div className={`${styles.mist} ${styles.mistB}`} aria-hidden />

      {/* name, bottom-left over the open mist */}
      <div className={styles.title}>
        <h1 className={styles.name} aria-label="Rajindu Amithirigala">
          {/* RAJINDU in the heavy display face; the surname is signed across its right end below */}
          <span className={styles.nameInk} aria-hidden>
            <span className={styles.nameFirst}>RAJINDU</span>
          </span>
        </h1>
        {/* a thin veil of mist drifting across the lower letters */}
        <div className={styles.veil} aria-hidden />
        {/* outside the h1: the name multiplies into the paper, which would erase white */}
        <span className={styles.nameLast} aria-hidden>
          Amithirigala
        </span>
        {/* roughens the letter edges so they read as ink soaked into the paper */}
        <svg className={styles.defs} aria-hidden>
          <filter id="ink-bleed" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="1.8" />
          </filter>
        </svg>
      </div>

      {/* branch from the top-left corner, with boards hanging from it */}
      <div className={styles.branchWrap}>
        <div className={styles.branch}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ink/branch.webp" alt="Ink painting of a cherry blossom branch" className={styles.branchImg} />
          <HangingBoards />
        </div>
      </div>

      <Petals />
    </section>
  );
}
