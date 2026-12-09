"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./About.module.css";
import { HERO_COVER_EVENT } from "./HeroStage";

/* black-and-white ink wash: pale grey body, deeper mottling, dark dried rim */
const LIGHT: [number, number, number] = [226, 224, 220];
const DEEP: [number, number, number] = [206, 203, 198];
const RIDGE: [number, number, number] = [120, 116, 111];

/** canvas pixel budget; the wash is drawn small and scaled up, which also softens it */
const BUDGET = 170_000;
const SPILL_MS = 2800;
/** width of the spill front, in arrival units */
const FRONT = 0.13;
/** when the spill, the text and the flower have all finished coming in (see About.module.css) */
const READY_MS = 3700;

type Wash = { w: number; h: number; rgba: Uint8ClampedArray; arr: Float32Array };

/** paints the wash at spill progress t (0 = nothing, >1 = all of it) */
function paint(ctx: CanvasRenderingContext2D, img: ImageData, wash: Wash, t: number) {
  const out = img.data;
  const { rgba, arr } = wash;
  for (let i = 0, n = arr.length; i < n; i++) {
    const j = i * 4;
    const a = rgba[j + 3];
    const k = a === 0 ? 0 : (t - arr[i]) / FRONT;
    if (k <= 0) {
      out[j + 3] = 0;
      continue;
    }
    if (k >= 1) {
      out[j] = rgba[j];
      out[j + 1] = rgba[j + 1];
      out[j + 2] = rgba[j + 2];
      out[j + 3] = a;
      continue;
    }
    // the wet front: fades in and runs darker as it spreads
    const s = k * k * (3 - 2 * k);
    const wet = 4 * k * (1 - k) * 0.22;
    out[j] = rgba[j] + (RIDGE[0] - rgba[j]) * wet;
    out[j + 1] = rgba[j + 1] + (RIDGE[1] - rgba[j + 1]) * wet;
    out[j + 2] = rgba[j + 2] + (RIDGE[2] - rgba[j + 2]) * wet;
    out[j + 3] = a * s;
  }
  ctx.putImageData(img, 0, 0);
}

export default function About() {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const sec = section.current,
      pan = panel.current,
      cv = canvas.current;
    if (!sec || !pan || !cv) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const worker = new Worker(new URL("./wash.worker.ts", import.meta.url), { type: "module" });
    let wash: Wash | null = null;
    let img: ImageData | null = null;
    let job = 0;
    let started: number | null = null; // time the spill began
    let raf = 0;
    let lastKey = "";
    let readyT: ReturnType<typeof setTimeout> | undefined;
    // tells SmoothScroll how heavy to make the scroll here: "spilling", then "ready"
    const root = document.documentElement;

    const frame = (now: number) => {
      raf = 0;
      if (!wash || !img || started === null) return;
      const u = reduce ? 1 : Math.min(1, (now - started) / SPILL_MS);
      const t = -0.02 + (1 - (1 - u) ** 2.4) * (1 + FRONT + 0.04); // quick pour, slow settle
      paint(ctx, img, wash, t);
      if (u < 1) raf = requestAnimationFrame(frame);
    };

    worker.onmessage = (e: MessageEvent<{ id: number; rgba: Uint8ClampedArray; arr: Float32Array }>) => {
      if (e.data.id !== job) return;
      cv.width = pending.w;
      cv.height = pending.h;
      wash = { w: pending.w, h: pending.h, rgba: e.data.rgba, arr: e.data.arr };
      img = ctx.createImageData(pending.w, pending.h);
      if (started !== null) {
        // resized after (or during) the spill: just redraw
        if (!raf) raf = requestAnimationFrame(frame);
      }
    };

    const pending = { w: 0, h: 0 };
    const build = () => {
      const c = cv.getBoundingClientRect(),
        p = pan.getBoundingClientRect();
      const key = `${Math.round(c.width)}x${Math.round(c.height)}`;
      if (!c.width || !c.height || key === lastKey) return;
      lastKey = key;
      const k = Math.min(1, Math.sqrt(BUDGET / (c.width * c.height)));
      pending.w = Math.round(c.width * k);
      pending.h = Math.round(c.height * k);
      const edge = Math.min(150, Math.max(56, p.width * 0.075)) * k;
      worker.postMessage({
        id: ++job,
        w: pending.w,
        h: pending.h,
        panel: [(p.left - c.left) * k, (p.top - c.top) * k, (p.right - c.left) * k, (p.bottom - c.top) * k],
        edge,
        light: LIGHT,
        deep: DEEP,
        ridge: RIDGE,
        seed: 0.713,
      });
    };
    build();

    let resizeT: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeT);
      resizeT = setTimeout(build, 180);
    });
    ro.observe(sec);

    // spill as soon as the clouds have fully covered the hero; wipe it again
    // when scrolling back up uncovers the hero, so it replays next time
    const onCover = (covered: boolean) => {
      if (covered && started === null) {
        started = performance.now();
        setShown(true);
        root.dataset.about = reduce ? "ready" : "spilling";
        if (!reduce) readyT = setTimeout(() => (root.dataset.about = "ready"), READY_MS);
        if (!raf) raf = requestAnimationFrame(frame);
      } else if (!covered && started !== null) {
        started = null;
        cancelAnimationFrame(raf);
        raf = 0;
        clearTimeout(readyT);
        delete root.dataset.about;
        setShown(false); // the canvas fades out via CSS; the next spill redraws every pixel
      }
    };
    const onCoverEvent = (e: Event) => onCover((e as CustomEvent<boolean>).detail);
    window.addEventListener(HERO_COVER_EVENT, onCoverEvent);
    if (window.__heroCovered) onCover(true);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeT);
      clearTimeout(readyT);
      delete root.dataset.about;
      ro.disconnect();
      window.removeEventListener(HERO_COVER_EVENT, onCoverEvent);
      worker.terminate();
    };
  }, []);

  return (
    <section ref={section} id="about" className={`${styles.about} ${shown ? styles.shown : ""}`}>
      <canvas ref={canvas} className={styles.wash} aria-hidden />
      <div ref={panel} className={styles.panel} data-scroll-brake="">
        {/* spider lilies in the bottom-right corner, swaying from the base of the stem */}
        <div className={styles.flower} aria-hidden data-bloom-source="">
          <span className={styles.flowerSway}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ink/flower.webp"
              alt="Ink drawing of spider lilies in bloom"
              className={styles.flowerFull}
            />
            {/* the same drawing without its lowest bloom, shown once that bloom falls (Education) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ink/flower-bare.webp"
              alt="Ink drawing of bare spider lily stems"
              className={styles.flowerBare}
            />
          </span>
        </div>
        <h2 className={styles.heading}>
          {/* portrait set into the first line, its foot on the baseline */}
          <span className={styles.portrait}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ink/portrait.webp" alt="Portrait of Rajindu Amithirigala" width={400} height={500} />
          </span>
          Building things that work, and feel right.
        </h2>
        <span className={styles.rule} aria-hidden />
        <p className={styles.text}>
          I&apos;m a second-year Software Engineering student at the University of Westminster (IIT) in Colombo. Most of
          what I know I learned by building: ideas that start as a &ldquo;what if&rdquo; and turn into projects of their
          own, somewhere between the web, machine learning and security.
        </p>
        <p className={`${styles.text} ${styles.textMore}`}>
          Away from the editor, I help run student clubs and the events they put on, and I spend my weekends on a sports
          field. Both have taught me what good software needs too: a plan, a team you can rely on, and the stubbornness
          to keep going when it gets hard.
        </p>
      </div>
    </section>
  );
}
