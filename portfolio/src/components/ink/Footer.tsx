"use client";

import { useEffect, useRef } from "react";
import styles from "./Footer.module.css";

/**
 * Footer, after the Blue Heritage footer by Watermelon studio: link columns over
 * a wide ink landscape. The landscape is three paintings joined by one river
 * (footer-scene.webp): the falls on the left, a boatman in the middle, a scholar
 * under a plum tree on the right. The tree is its own layer (footer-tree.webp)
 * and sways a little; now and then a petal drifts off it, lands on the water and
 * leaves a ripple (drawn on a canvas, in the scene's own 2400×780 units).
 */

const CV_FILE = "Rajindu-Amithirigala-CV.pdf";
const GH = "https://github.com/Rajindu-Amithirigala";
const EMAIL = "rajinduamithirigala2007@gmail.com";

const EXPLORE = [
  { label: "About", href: "#about" },
  { label: "Education", href: "#education" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Leadership", href: "#leadership" },
];
const WORK = [
  { label: "Flood prediction model", href: `${GH}/Flood_Prediction_Model` },
  { label: "Malicious URL detection", href: `${GH}/Malicious_URL_Detection_Model` },
  { label: "YarnOS", href: "https://yarn-os.com" },
  { label: "CamRead", href: `${GH}/CamRead-Hand_gesture_recognition` },
  { label: "CashEase", href: `${GH}/CashEase-Cash_Management_Application` },
];
const CONNECT = [
  { label: "GitHub", href: GH },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rajindu-amithirigala" },
];

/* ---------- petals and ripples, in scene units (the scene is 2400×780) ---------- */
const SW = 2400,
  SH = 780;
/** where the blossoms are, and the open water they can land on (the scholar's rocks start at x ≈ 2080) */
const BLOOM = { x0: 1880, x1: 2260, y0: 90, y1: 330 };
const POND = { x0: 1480, x1: 2070, y0: 625, y1: 760 };

type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  ph: number;
  land: number;
  age: number;
  floated: number;
};
type Ripple = { x: number; y: number; age: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function newPetal(): Petal {
  const x = rand(BLOOM.x0, BLOOM.x1),
    y = rand(BLOOM.y0, BLOOM.y1);
  const land = rand(POND.y0, POND.y1);
  // drift left far enough to come down over the water, not the rocks
  const t = (land - y) / 34; // seconds to fall, at ~34 units/s
  const targetX = rand(POND.x0, POND.x1);
  return {
    x,
    y,
    vx: (targetX - x) / t,
    vy: 34,
    rot: rand(0, Math.PI),
    spin: rand(-1.2, 1.2),
    ph: rand(0, 6),
    land,
    age: 0,
    floated: -1,
  };
}

function drawPetal(ctx: CanvasRenderingContext2D, p: Petal, alpha: number) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 5.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#f6efec";
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(42, 39, 36, 0.55)";
  ctx.stroke();
  ctx.restore();
}

function drawRipple(ctx: CanvasRenderingContext2D, r: Ripple) {
  // two rings, one just behind the other, widening and fading
  for (const lag of [0, 0.7]) {
    const t = (r.age - lag) / 2.6;
    if (t <= 0 || t >= 1) continue;
    const rx = 6 + t * 46;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, rx, rx * 0.26, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(42, 39, 36, ${(0.38 * (1 - t) ** 1.4).toFixed(3)})`;
    ctx.stroke();
  }
}

export default function Footer() {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = scene.current,
      cv = canvas.current;
    if (!box || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let petals: Petal[] = [];
    let ripples: Ripple[] = [];
    let raf = 0,
      last = 0,
      nextPetal = 0.6,
      visible = false;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(box.clientWidth * dpr);
      cv.height = Math.round(box.clientHeight * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box);

    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;

      nextPetal -= dt;
      if (nextPetal <= 0 && petals.length < 9) {
        petals.push(newPetal());
        nextPetal = rand(1.2, 2.6);
      }
      for (const p of petals) {
        p.age += dt;
        if (p.floated < 0) {
          // falling: a slow sideways flutter on top of the drift
          p.x += (p.vx + Math.sin(p.age * 1.7 + p.ph) * 14) * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
          if (p.y >= p.land) {
            p.y = p.land;
            p.floated = 0;
            ripples.push({ x: p.x, y: p.y, age: 0 });
          }
        } else {
          // on the water: drifts a touch with the river, then soaks away
          p.floated += dt;
          p.x -= 4 * dt;
        }
      }
      petals = petals.filter((p) => p.floated < 3.5);
      for (const r of ripples) r.age += dt;
      ripples = ripples.filter((r) => r.age < 3.4);

      const k = cv.width / SW;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, SW, SH);
      for (const r of ripples) drawRipple(ctx, r);
      for (const p of petals) {
        const a = p.floated < 0 ? Math.min(1, p.age * 2) : 1 - p.floated / 3.5;
        drawPetal(ctx, p, a);
      }
    };

    // only animate while the footer is on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(box);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <footer id="contact" className={styles.footer}>
      {/* on wide screens the text sits in the open sky between the falls and the plum tree */}
      <div className={styles.stage}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <p className={styles.name}>Rajindu Amithirigala</p>
            <p className={styles.tagline}>
              Software engineering student in Colombo, building things that work, and feel right.
            </p>
            <ul className={styles.contact}>
              <li>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </li>
              <li>Colombo, Sri Lanka</li>
            </ul>
          </div>

          <nav className={styles.col} aria-label="Sections">
            <h2 className={styles.colTitle}>Explore</h2>
            <ul>
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.col} aria-label="Projects">
            <h2 className={styles.colTitle}>Work</h2>
            <ul>
              {WORK.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.col} aria-label="Elsewhere">
            <h2 className={styles.colTitle}>Connect</h2>
            <ul>
              {CONNECT.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={`/${CV_FILE}`} download={CV_FILE}>
                  Download CV
                </a>
              </li>
              <li className={styles.toTopItem}>
                {/* the same button as the nav's Download CV: dark, label rolls on hover */}
                <a href="#top" className={styles.toTop}>
                  <span className={styles.roll} aria-label="Back to top">
                    <span aria-hidden>Back to top</span>
                    <span aria-hidden>Back to top</span>
                  </span>
                  <span className={styles.arrow} aria-hidden>
                    ↑
                  </span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* the landscape: falls, boatman, and the plum tree that sways and lets its petals go */}
        <div ref={scene} className={styles.scene} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.layer}
            src="/ink/footer-scene.webp"
            alt="Ink landscape of a waterfall and pavilion, a boatman on a river below distant mountains, and a scholar under a plum tree"
            loading="lazy"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`${styles.layer} ${styles.tree}`}
            src="/ink/footer-tree.webp"
            alt="Ink painting of a flowering plum tree"
            loading="lazy"
          />
          <canvas ref={canvas} className={styles.layer} />
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© 2026 Rajindu Amithirigala</p>
      </div>
    </footer>
  );
}
