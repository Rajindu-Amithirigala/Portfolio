"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroStage.module.css";

/*
 * Pins the hero while a light mist rises over it. The stage is taller
 * than the screen, and the extra height is the scroll "runway" for the
 * transition. The page only moves on once the mist and the paper haze
 * have covered the hero completely, so the about section never shows
 * while the hero is still visible.
 *
 * Smoothing comes from the page scroller (SmoothScroll / Lenis), so this
 * just maps the scroll position each frame. Near the end the mist thins
 * out and drifts off, leaving bare paper for the about section to spill onto.
 *
 * The mist is three thin bands (mist.webp, tiled sideways) drifting slowly at
 * different heights and speeds, riding the soft leading edge of the haze.
 */

/** where in the runway the cover is complete */
const COVERED_AT = 0.62;
/** where the mist starts to thin out, after the cover */
const CLEAR_FROM = 0.64;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** fired on window when the mist finishes covering the hero (detail: true) or uncover it (false) */
export const HERO_COVER_EVENT = "herocover";
declare global {
  interface Window {
    __heroCovered?: boolean;
  }
}

export default function HeroStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const clouds = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const sc = scene.current;
    const cl = clouds.current;
    if (!el || !sc || !cl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastT = -1,
      lastOut = -1;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? clamp01(-r.top / run) : 0;
      const t = ease(clamp01(p / COVERED_AT));
      const out = ease(clamp01((p - CLEAR_FROM) / (1 - CLEAR_FROM)));
      // written only when they change, and only on the elements that use them:
      // a variable set on the stage would restyle the whole hero on every scroll frame
      if (t !== lastT || out !== lastOut) {
        lastT = t;
        lastOut = out;
        cl.style.setProperty("--t", t.toFixed(4));
        cl.style.setProperty("--out", out.toFixed(4));
        if (!reduce) sc.style.scale = (1 + t * 0.04).toFixed(5);
      }
      const covered = p >= COVERED_AT - 0.015;
      if (covered !== window.__heroCovered) {
        window.__heroCovered = covered;
        window.dispatchEvent(new CustomEvent(HERO_COVER_EVENT, { detail: covered }));
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return (
    <div ref={stage} className={styles.stage} data-hero-stage>
      <div className={styles.pin}>
        <div ref={scene} className={styles.scene}>
          {children}
        </div>

        <div ref={clouds} className={styles.clouds} aria-hidden>
          <div className={styles.fog} />
          <div className={`${styles.mist} ${styles.mistFar}`}>
            <div className={styles.drift} />
          </div>
          <div className={`${styles.mist} ${styles.mistMid}`}>
            <div className={styles.drift} />
          </div>
          <div className={`${styles.mist} ${styles.mistNear}`}>
            <div className={styles.drift} />
          </div>
        </div>
      </div>
    </div>
  );
}
