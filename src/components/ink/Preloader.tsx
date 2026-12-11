"use client";

import { useEffect, useState } from "react";
import { preload } from "react-dom";
import styles from "./Preloader.module.css";
import { INTRO_REVEAL, SEEN_KEY } from "./intro";

/*
 * Intro: a torii gate is painted into the middle of a blank sheet in brush
 * order (the top beam left to right, then the tie beam, then the pillars
 * running down into their drips), and the lantern hanging in the gateway sways
 * on its cord while the hero loads. Once it's ready we walk through the gate:
 * it rushes towards us and fades past, while the sheet opens from inside the
 * gateway outwards, so the village is what's on the other side.
 *
 * Rules it keeps:
 * - Once per browser session, and never on a deep link (#projects...). An
 *   inline script in <head> (INTRO_SCRIPT, in intro.ts) decides before first
 *   paint by setting <html data-preload>, so the page never flashes underneath.
 *   ?intro replays it.
 * - On screen at least MIN_MS (the drawing always finishes), at most MAX_MS
 *   (it stops waiting on slow assets).
 * - Leaves as soon as the hero images and fonts are ready; a click, tap or key
 *   stops it waiting for them.
 * - Reduced motion: the gate already painted and still, then a short fade.
 * - Scroll is locked while it's up; the hero intro, nav and sound button wait
 *   for INTRO_REVEAL so they play as the sheet clears, not hidden under it.
 */

/** the drawing takes this long, so never leave before it */
const MIN_MS = 2500;
const MAX_MS = 6000;
/** from the start of the exit: when the page underneath starts its own intro (at once, so the
 * landscape is already fading in under the sheet when the gateway opens onto it) */
const REVEAL_AT = 0;
/** from the start of the exit: when everything has gone */
const DONE_AT = 2200;

/** idle: shown or hidden by CSS alone (html[data-preload]); leave: the exit, kept up by class; done: removed */
type Phase = "idle" | "leave" | "done";

const GATE = "/ink/torii.webp";
const LANTERN = "/ink/torii-lantern.webp";

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("idle");
  // <link rel=preload> in the server HTML, so the gate is there to paint from the first frame
  preload(GATE, { as: "image", fetchPriority: "high" });
  preload(LANTERN, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.preload === undefined) return; // no intro this visit: the markup stays hidden
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.scrollTo(0, 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timers: ReturnType<typeof setTimeout>[] = [];
    let leaving = false;
    const leave = () => {
      if (leaving) return;
      leaving = true;
      setPhase("leave");
      timers.push(
        setTimeout(
          () => {
            delete root.dataset.preload;
            window.dispatchEvent(new Event(INTRO_REVEAL));
          },
          reduce ? 0 : REVEAL_AT,
        ),
        setTimeout(() => setPhase("done"), reduce ? 700 : DONE_AT),
      );
    };

    // ready = hero images decoded + fonts loaded (or the visitor asked to move on), never before MIN_MS
    let skip = () => {};
    const skipped = new Promise<void>((r) => (skip = r));
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("#top img"));
    const assets = Promise.all([
      document.fonts?.ready,
      ...imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {}))),
    ]);
    const min = new Promise((r) => timers.push(setTimeout(r, reduce ? 500 : MIN_MS)));
    Promise.all([Promise.race([assets, skipped]), min]).then(leave);
    timers.push(setTimeout(leave, MAX_MS));

    const onSkip = () => skip();
    window.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div className={`${styles.root} ${phase === "leave" ? styles.leave : ""}`} aria-hidden>
      {/* the sheet while it waits; swapped for the portal (the same sheet with a hole in it) as we go through */}
      <div className={styles.paper} />
      <div className={styles.portal} />
      {/* ink on a transparent ground, so it sits straight on the sheet */}
      <div className={styles.gate}>
        {/* its reflection in still water at its foot: the picture flipped about the base of the posts */}
        <div className={styles.reflection} />
        {/* the lantern's reflection: flipped, so the same swing reads as its mirror image */}
        <div className={styles.lanternReflect}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LANTERN} alt="" />
        </div>
        {/* a soft pool of shade on the ground beneath it */}
        <div className={styles.shadow} />
        {/* the picture in three strips, each uncovered in turn the way a brush would lay it down */}
        <div className={`${styles.band} ${styles.beam}`}>
          <div className={styles.ink} />
          <i className={styles.cover} />
        </div>
        <div className={`${styles.band} ${styles.tie}`}>
          <div className={styles.ink} />
          <i className={styles.cover} />
        </div>
        <div className={`${styles.band} ${styles.posts}`}>
          <div className={styles.ink} />
          <i className={styles.cover} />
        </div>
        {/* cut out of the picture so it can sway from where its cord leaves the tie beam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.lantern} src={LANTERN} alt="" />
      </div>
    </div>
  );
}
