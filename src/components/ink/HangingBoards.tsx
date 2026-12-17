"use client";

import { useEffect, useMemo, useRef } from "react";
import { onScreen } from "./onScreen";
import { isTouch } from "./touch";
import styles from "./HangingBoards.module.css";

/*
 * Hang points are percentages of the branch image (where a bare twig is);
 * string length is in % of the branch width so everything scales together.
 */
const TAGS = [
  { label: "Software Eng", x: 26.1, y: 29.8, len: 4, href: "#projects" },
  { label: "Web Dev", x: 35.3, y: 49.4, len: 3, href: "#projects" },
  { label: "AI / ML", x: 58.3, y: 43.3, len: 6, href: "#projects" },
  { label: "Cyber Sec", x: 77.8, y: 33.9, len: 9, href: "#skills" },
];

/* deterministic torn-paper outline, so server and client render the same shape */
function tornEdge(seed: number) {
  let s = seed * 9301 + 49297;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pts: string[] = [];
  const top = 6; // a little rounded/torn at the top
  for (let i = 0; i <= 6; i++) pts.push(`${(i / 6) * 100}% ${r() * top}%`);
  for (let i = 1; i <= 14; i++) pts.push(`${100 - r() * 7}% ${(i / 14) * 100}%`);
  for (let i = 5; i >= 0; i--) pts.push(`${(i / 6) * 100}% ${100 - r() * 4}%`);
  for (let i = 13; i >= 1; i--) pts.push(`${r() * 7}% ${(i / 14) * 100}%`);
  return `polygon(${pts.join(",")})`;
}

export default function HangingBoards() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const shapes = useMemo(() => TAGS.map((_, i) => tornEdge(i + 3)), []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const branch = refs.current[0]?.parentElement; // the branch the tags hang from
    // pendulum state (angle relative to the branch); start swung out so they settle in on load
    const st = TAGS.map((_, i) => ({ a: (i % 2 ? -1 : 1) * 0.55, v: 0 }));
    const p = { x: -1e4, y: -1e4, vx: 0, t: performance.now() };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(8, now - p.t);
      p.vx = ((e.clientX - p.x) / dt) * 16;
      p.x = e.clientX;
      p.y = e.clientY;
      p.t = now;
    };
    // no cursor to brush the tags with on a phone
    const touch = isTouch();
    if (!touch) window.addEventListener("pointermove", onMove, { passive: true });

    // pendulum lengths, measured once and again on resize (reading them every
    // frame, right after moving the tags, would force a layout each frame)
    const lens = TAGS.map(() => 120);
    const measure = () =>
      TAGS.forEach((_, i) => {
        const el = refs.current[i];
        const card = cards.current[i];
        if (el && card) lens[i] = el.offsetHeight + card.offsetHeight / 2 || 120;
      });
    measure();
    const ro = new ResizeObserver(measure);
    refs.current.forEach((el) => el && ro.observe(el));

    // wind: two slow swells plus an occasional gust that comes and goes
    const gustEnv = (t: number) => Math.max(0, Math.sin(t / 5200)) ** 6;
    const wind = (t: number, k: number) =>
      0.55 * Math.sin(t / 900 + k * 1.3) +
      0.35 * Math.sin(t / 2300 + k) +
      1.4 * gustEnv(t) * Math.sin(t / 260 + k * 0.7);
    // branch angle (radians): gentle sway, bending further in gusts
    const branchAngle = (t: number) =>
      (1.0 * Math.sin(t / 1500) + 0.5 * Math.sin(t / 650 + 1.2) + 1.1 * gustEnv(t) * Math.sin(t / 320)) *
      (Math.PI / 180);

    let raf = 0;
    let last = performance.now();
    let bPrev = branchAngle(last);
    let bVel = 0;
    const seen = branch ? onScreen(branch) : null; // rest while the hero is scrolled away
    let paused = false;
    const loop = (now: number) => {
      if (seen && !seen.visible) {
        paused = true;
        raf = requestAnimationFrame(loop);
        return;
      }
      if (paused) {
        // back on screen: pick the branch up where it is now, so the tags don't jolt
        paused = false;
        last = now;
        bPrev = branchAngle(now);
        bVel = 0;
      }
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      // sway the branch; the tags hang from it, so they ride along
      const b = branchAngle(now);
      const newVel = dt > 0 ? (b - bPrev) / dt : 0;
      const bAcc = dt > 0 ? (newVel - bVel) / dt : 0;
      bVel = newVel;
      bPrev = b;
      if (branch) branch.style.rotate = `${b.toFixed(5)}rad`;

      st.forEach((s, i) => {
        const el = refs.current[i];
        const card = cards.current[i];
        if (!el || !card) return;
        const len = lens[i];
        let acc =
          -(2600 / len) * Math.sin(s.a + b) - // gravity acts in the world, not the branch's frame
          0.9 * s.v - // light damping so they keep moving
          1.0 * bAcc + // inertia: the tag lags behind the branch
          2.2 * wind(now, i);
        // brushing a tag with the cursor pushes it the way the cursor moves
        // (only looked for while the cursor is actually moving)
        if (!touch && now - p.t < 150) {
          const r = card.getBoundingClientRect();
          if (p.x > r.left - 12 && p.x < r.right + 12 && p.y > r.top - 12 && p.y < r.bottom + 12) {
            acc += Math.max(-90, Math.min(90, p.vx * 3.5));
          }
        }
        s.v += acc * dt;
        s.a += s.v * dt;
        s.a = Math.max(-1.0, Math.min(1.0, s.a));
        el.style.transform = `rotate(${s.a.toFixed(4)}rad)`;
      });
      p.vx *= 0.85;
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => {
      seen?.stop();
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      {TAGS.map((t, i) => (
        <div
          key={t.label}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={styles.hanger}
          style={
            {
              left: `${t.x}%`,
              top: `${t.y}%`,
              "--len": `${t.len}cqw`,
              animationDelay: `${1.6 + i * 0.12}s`,
            } as React.CSSProperties
          }
        >
          <span className={styles.string} />
          <a
            href={t.href}
            className={styles.tag}
            ref={(el) => {
              cards.current[i] = el;
            }}
          >
            <span className={styles.paper} style={{ clipPath: shapes[i] }}>
              <span className={styles.hole} />
              <span className={styles.label}>{t.label}</span>
            </span>
          </a>
        </div>
      ))}
    </>
  );
}
