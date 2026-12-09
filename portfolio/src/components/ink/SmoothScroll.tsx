"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/** wheel speed while About is still spilling in */
const SPILL_DRAG = 0.35;
/** wheel speed at the heaviest point once About is fully drawn (panel centred on screen) */
const READY_DRAG = 0.45;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * How much of each wheel step to keep. About marks itself on <html data-about>:
 * while it spills, the whole page scrolls slowly so the painting can finish;
 * once it's drawn, the scroll gets heavy around the panel so it settles there
 * instead of being flicked past, and frees up again as you move away.
 */
function drag(): number {
  const state = document.documentElement.dataset.about;
  if (state === "spilling") return SPILL_DRAG;
  if (state !== "ready") return 1;
  const panel = document.querySelector<HTMLElement>("[data-scroll-brake]");
  if (!panel) return 1;
  const r = panel.getBoundingClientRect();
  const vh = window.innerHeight;
  const off = Math.abs(r.top + r.height / 2 - vh / 2) / vh; // 0 = centred
  const near = 1 - smoothstep(0.08, 0.55, off);
  return 1 - (1 - READY_DRAG) * near;
}

/** Eased, inertial page scrolling (Lenis). Off for reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11, // lower = heavier glide
      wheelMultiplier: 0.95,
      anchors: true, // #about etc. glide too
      virtualScroll: (data) => {
        const k = drag();
        data.deltaY *= k;
        data.deltaX *= k;
        return true;
      },
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
