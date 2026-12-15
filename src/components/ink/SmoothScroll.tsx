"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { veilTo } from "./PageVeil";

/** wheel speed everywhere else: the whole page has a heavy, weighted glide */
const BASE_DRAG = 0.6;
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
  if (state !== "ready") return BASE_DRAG;
  const panel = document.querySelector<HTMLElement>("[data-scroll-brake]");
  if (!panel) return BASE_DRAG;
  const r = panel.getBoundingClientRect();
  const vh = window.innerHeight;
  const off = Math.abs(r.top + r.height / 2 - vh / 2) / vh; // 0 = centred
  const near = 1 - smoothstep(0.08, 0.55, off);
  return BASE_DRAG - (BASE_DRAG - READY_DRAG) * near;
}

/**
 * Where a link to this element should leave the page (a scroll position).
 * Most sections land with their top at the top of the screen. About lands a
 * little higher: its panel centred (where the scroll settles anyway) and with
 * Education still below the screen, so the bloom stays on the flower instead
 * of having already fallen to Education's pond.
 */
function landing(target: HTMLElement | null): number {
  if (!target) return 0;
  const top = target.getBoundingClientRect().top + window.scrollY;
  if (target.id !== "about") return top;
  const vh = window.innerHeight;
  const panel = target.querySelector<HTMLElement>("[data-scroll-brake]");
  let y = top;
  if (panel) {
    const r = panel.getBoundingClientRect();
    y = r.top + window.scrollY + r.height / 2 - vh / 2;
  }
  const edu = document.getElementById("education");
  if (edu) y = Math.min(y, edu.getBoundingClientRect().top + window.scrollY - vh * 1.02);
  return Math.max(0, y);
}

/** the site's other pages, opened under the mist (a case study, the privacy notice) */
const VEILED_PAGE = /^\/(work\/[\w-]+|privacy)\/?$/;

/** Eased, inertial page scrolling (Lenis). Off for reduced motion. */
export default function SmoothScroll() {
  const router = useRouter();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.075, // lower = heavier glide
      wheelMultiplier: 0.95,
      virtualScroll: (data) => {
        if (document.documentElement.dataset.preload !== undefined) return false; // the intro is up
        if (document.documentElement.dataset.veil !== undefined) return false; // mid-jump under the mist
        const k = drag();
        data.deltaY *= k;
        data.deltaX *= k;
        return true;
      },
    });

    // in-page links (#about, #top...): a short hop glides there; anything further
    // is covered by the hero's mist (PageVeil), jumped under cover, then revealed,
    // so it never scrolls through every section on the way
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    // links to another page of the site. Caught on the way down (capture, on window),
    // before Next's <Link> handles them: the glide stops at once, or its last frames
    // would scroll the next page down after it opens; and a case study or the privacy
    // notice opens under the mist, like a jump across this page.
    const onPageLink = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href^='/']:not([href^='/#'])");
      if (!link) return;
      lenis.stop();
      const href = link.getAttribute("href") ?? "";
      if (link.target === "_blank" || link.hasAttribute("download") || !VEILED_PAGE.test(href)) return;
      router.prefetch(href);
      const open = () =>
        new Promise<void>((done) => {
          router.push(href, { scroll: false });
          const since = performance.now();
          // hold the mist until the new page is up, then put it at its top
          const wait = () => {
            if (location.pathname.replace(/\/$/, "") !== href.replace(/\/$/, "") && performance.now() - since < 8000) {
              requestAnimationFrame(wait);
              return;
            }
            window.scrollTo(0, 0);
            requestAnimationFrame(() => done());
          };
          requestAnimationFrame(wait);
        });
      if (!veilTo(open)) return;
      e.preventDefault();
      e.stopPropagation(); // Next's <Link> never sees it: the page changes under the mist instead
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const hash = a.getAttribute("href") ?? "";
      const target = hash === "#" || hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
      if (target === null) return;
      e.preventDefault();
      const y = target === 0 ? 0 : landing(target);
      const screens = Math.abs(y - window.scrollY) / window.innerHeight;
      if (screens > 1.2 && veilTo(() => lenis.scrollTo(target === 0 ? 0 : landing(target), { immediate: true, force: true }))) return;
      lenis.scrollTo(y, { duration: Math.min(1.6, 0.9 + screens * 0.3), easing: ease, force: true });
    };
    window.addEventListener("click", onPageLink, true);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("click", onPageLink, true);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, [router]);
  return null;
}
