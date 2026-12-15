"use client";

import { useEffect, useRef } from "react";
import hero from "./HeroStage.module.css";
import styles from "./PageVeil.module.css";

/*
 * The hero-to-about mist, on demand: for jumps across the page (the nav links),
 * the same paper haze and drifting mist rise over the screen, the page moves to
 * the target underneath while it's covered, and the mist then thins and drifts
 * off to show the section. It reuses HeroStage's styles, driven by time here
 * instead of by scroll. Mounted in the root layout, so it stays over the screen
 * while a whole page changes (a case study, the privacy notice) underneath.
 */

const COVER_MS = 950;
const HOLD_MS = 180; // covered: the jump happens, and the new section settles
const CLEAR_MS = 1150;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** what to do while covered; a promise (a page change) holds the cover until it settles */
type Jump = () => void | Promise<void>;
type Run = (jump: Jump) => void;
let runVeil: Run | null = null;

/** cover the page, call jump() while it's hidden, then clear; false if there's no veil mounted */
export function veilTo(jump: Jump): boolean {
  if (!runVeil) return false;
  runVeil(jump);
  return true;
}

export default function PageVeil() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let busy = false;
    let pending: Jump | null = null;

    const set = (t: number, out: number) => {
      el.style.setProperty("--t", t.toFixed(4));
      el.style.setProperty("--out", out.toFixed(4));
    };

    runVeil = (jump) => {
      // a second click while it's running: just retarget the jump
      if (busy) {
        pending = jump;
        return;
      }
      busy = true;
      pending = jump;
      el.classList.add(styles.active);
      document.documentElement.dataset.veil = ""; // SmoothScroll ignores the wheel meanwhile
      const start = performance.now();
      let jumped = false;
      let settled = false; // the jump has finished (at once, or when its page has opened)
      let clearFrom = 0; // when the mist starts to thin
      const run = (j: Jump) => {
        settled = false;
        Promise.resolve(j())
          .catch(() => {})
          .then(() => (settled = true));
      };
      const frame = (now: number) => {
        const ms = now - start;
        if (ms < COVER_MS) {
          set(ease(clamp01(ms / COVER_MS)), 0);
        } else if (!clearFrom) {
          set(1, 0);
          if (!jumped) {
            jumped = true;
            if (pending) run(pending);
            pending = null;
          }
          if (settled && ms >= COVER_MS + HOLD_MS) clearFrom = now;
        } else {
          if (pending) {
            run(pending); // clicked again while covered
            pending = null;
          }
          const out = ease(clamp01((now - clearFrom) / CLEAR_MS));
          set(1, out);
          if (out >= 1) {
            el.classList.remove(styles.active);
            delete document.documentElement.dataset.veil;
            set(0, 0);
            busy = false;
            raf = 0;
            return;
          }
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    return () => {
      runVeil = null;
      cancelAnimationFrame(raf);
      delete document.documentElement.dataset.veil;
    };
  }, []);

  return (
    <div ref={root} className={styles.veil} aria-hidden>
      <div className={`${hero.fog} ${styles.fog}`} />
      <div className={`${hero.mist} ${hero.mistFar}`}>
        <div className={hero.drift} />
      </div>
      <div className={`${hero.mist} ${hero.mistMid}`}>
        <div className={hero.drift} />
      </div>
      <div className={`${hero.mist} ${hero.mistNear}`}>
        <div className={hero.drift} />
      </div>
    </div>
  );
}
