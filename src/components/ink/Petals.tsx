"use client";

import { useEffect, useRef } from "react";
import { onScreen } from "./onScreen";
import { isTouch } from "./touch";
import styles from "./Petals.module.css";

const COUNT = 16;

/** blossom petals that drift down from the branch and dodge the cursor a little */
export default function Petals() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = box.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const touch = isTouch();
    const all = Array.from(root.children) as HTMLSpanElement[];
    // half as many on a phone; the rest stay hidden
    const els = touch ? all.filter((_, i) => i % 2 === 0) : all;
    if (touch) all.forEach((el, i) => i % 2 && (el.style.display = "none"));
    const m = { x: -1e4, y: -1e4 };
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      m.x = e.clientX - r.left;
      m.y = e.clientY - r.top;
    };
    if (!touch) window.addEventListener("pointermove", onMove, { passive: true });

    const spawn = (first: boolean) => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      return {
        x: Math.random() * W * 0.5,
        y: first ? Math.random() * H : Math.random() * H * 0.35 - 30,
        vy: 22 + Math.random() * 30,
        sway: 18 + Math.random() * 30,
        ph: Math.random() * 6.28,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 90,
        drift: 18 + Math.random() * 30, // wind to the right
        s: 0.6 + Math.random() * 0.8,
        px: 0,
        pv: 0,
      };
    };
    const ps = els.map(() => spawn(true));

    let raf = 0;
    let last = performance.now();
    const seen = onScreen(root); // no petals drawn while the hero is scrolled away
    const loop = (now: number) => {
      if (!seen.visible) {
        last = now;
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const H = root.clientHeight;
      ps.forEach((p, i) => {
        p.y += p.vy * dt;
        p.x += p.drift * dt;
        p.ph += dt * 1.6;
        p.rot += p.vr * dt;
        // push away from the cursor
        const x = p.x + Math.sin(p.ph) * p.sway + p.px;
        const dx = x - m.x;
        const dy = p.y - m.y;
        const d = Math.hypot(dx, dy);
        if (d < 110) p.pv += (dx / (d || 1)) * (1 - d / 110) * 900 * dt;
        p.pv -= p.px * 4 * dt;
        p.pv *= 0.94;
        p.px += p.pv * dt;
        if (p.y > H + 30) Object.assign(ps[i], spawn(false));
        const fade = Math.min(1, Math.max(0, (H - p.y) / 160));
        els[i].style.opacity = String(0.9 * fade);
        els[i].style.transform =
          `translate3d(${x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${p.rot.toFixed(1)}deg) rotateX(${(Math.sin(p.ph * 1.7) * 60).toFixed(1)}deg) scale(${p.s})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      seen.stop();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={box} className={styles.petals} aria-hidden>
      {Array.from({ length: COUNT }, (_, i) => (
        <span key={i} className={styles.petal} />
      ))}
    </div>
  );
}
