"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import styles from "./Projects.module.css";
import { inkCanvas, type InkMask } from "./inkPainting";

const GH = "https://github.com/Rajindu-Amithirigala";

/**
 * Branch pieces cut from one pine painting, top of the tree to the bottom, so the
 * section climbs down the tree. w is the piece's width on a wide screen, in vw;
 * the aspect ratio is the file's own.
 */
const PIECES = {
  crown: { src: "/ink/pine-crown.webp", ar: 760 / 470, w: 50 },
  sprig: { src: "/ink/pine-sprig.webp", ar: 420 / 380, w: 38 },
  bough: { src: "/ink/pine-bough.webp", ar: 410 / 640, w: 27 },
  reach: { src: "/ink/pine-reach.webp", ar: 700 / 580, w: 46 },
  root: { src: "/ink/pine-root.webp", ar: 570 / 620, w: 34 },
} as const;

/**
 * Little scenes set around the project cards, read top to bottom as a trip down a
 * river: the waterfall at its source, a fort and a town on the horizon, canal
 * houses and an arched bridge, then a heron by a quiet lake at the end. They're cut
 * from a line-drawn town and three ink paintings; each is used once. w/h are the
 * file's size.
 */
const SCENES = {
  falls: { w: 486, h: 660 },
  islet: { w: 346, h: 330 },
  pine: { w: 186, h: 180 },
  fort: { w: 200, h: 196 },
  distant: { w: 586, h: 150 },
  pagoda: { w: 328, h: 261 },
  houses: { w: 286, h: 320 },
  arch: { w: 390, h: 200 },
  quay: { w: 310, h: 351 },
  pavilions: { w: 330, h: 191 },
  heron: { w: 560, h: 556 },
} as const;

/** a scene and where it sits against the card (CSS lengths; width is a share of the card) */
type Placement = {
  scene: keyof typeof SCENES;
  width: string;
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
};

type Project = {
  piece: keyof typeof PIECES;
  /** which edge the branch grows from; the card sits on the other side */
  side: "l" | "r";
  kind: string;
  year: string;
  title: string;
  desc: string;
  tags: string[];
  link: { href: string; label: string };
  /** a case study page on this site, linked beside the outside link */
  study?: string;
  /** a screenshot for the laptop screen (in public/, about 5:3), once there is one */
  shot?: string;
  /** scenes peeking out from behind the card */
  scenes: Placement[];
};

const PROJECTS: Project[] = [
  {
    piece: "crown",
    side: "l",
    kind: "Machine learning · Kelani River basin",
    year: "2026 – now",
    title: "Flood prediction model",
    desc: "An early-warning model for floods on Sri Lanka's Kelani River. I built the dataset from scratch: 2,094 water-level reports from the Disaster Management Centre, parsed into 11,430 readings across seven stations and labelled against the official flood thresholds, then joined with NASA rainfall data to predict floods up to 24 hours ahead.",
    tags: ["Python", "Pandas", "scikit-learn", "Jupyter"],
    link: { href: `${GH}/Flood_Prediction_Model`, label: "GitHub" },
    study: "/work/flood-prediction",
    shot: "/shots/flood.webp",
    scenes: [
      { scene: "falls", width: "58%", right: "-30%", bottom: "calc(100% - 5rem)" },
      { scene: "islet", width: "50%", left: "-34%", top: "calc(100% - 5rem)" },
      { scene: "pine", width: "22%", left: "-16%", bottom: "calc(100% - 0.5rem)" },
    ],
  },
  {
    piece: "sprig",
    side: "r",
    kind: "Machine learning · Security",
    year: "2026",
    title: "Malicious URL detection",
    desc: "Sorts web addresses into phishing, malware, defacement or safe, trained on 651,191 labelled URLs. Every signal comes from the address itself, thirteen hand-built features from typosquatting to suspicious file types, fed to a voting ensemble of Random Forest, XGBoost and Logistic Regression.",
    tags: ["Python", "scikit-learn", "XGBoost", "Pandas"],
    link: {
      href: `${GH}/Malicious_URL_Detection_Model`,
      label: "GitHub",
    },
    study: "/work/malicious-url-detection",
    shot: "/shots/malicious-url.webp",
    scenes: [
      { scene: "fort", width: "38%", left: "-12%", bottom: "calc(100% - 1.5rem)" },
      { scene: "distant", width: "84%", right: "-44%", top: "calc(100% - 2rem)" },
    ],
  },
  {
    piece: "bough",
    side: "l",
    kind: "Computer vision · Team project",
    year: "2025 – now",
    title: "YarnOS",
    desc: "A computer-vision quality-control and operating system for apparel factories, built by our team at Opti5 Labs and validated and supported by MAS Holdings and Velona. I'm the team's project manager: I run our Agile sprints and work with factory engineers on what the floor actually needs.",
    tags: ["Computer vision", "Agile", "Project management"],
    link: { href: "https://yarn-os.com", label: "yarn-os.com" },
    study: "/work/yarnos",
    shot: "/shots/yarnos.webp",
    scenes: [
      { scene: "pagoda", width: "60%", left: "-30%", bottom: "calc(100% - 2.5rem)" },
      { scene: "houses", width: "46%", right: "-38%", bottom: "2%" },
    ],
  },
  {
    piece: "reach",
    side: "r",
    kind: "Computer vision · Desktop app",
    year: "2025",
    title: "CamRead",
    desc: "Live hand-gesture recognition from a webcam. MediaPipe and OpenCV track 21 points on the hand, a classifier I wrote turns finger positions into gestures, and a Tkinter window answers each one with an animated GIF. It all runs offline.",
    tags: ["Python", "MediaPipe", "OpenCV", "Tkinter"],
    link: {
      href: `${GH}/CamRead-Hand_gesture_recognition`,
      label: "View on GitHub",
    },
    shot: "/shots/camread.webp",
    scenes: [
      { scene: "arch", width: "66%", right: "-36%", bottom: "calc(100% - 3rem)" },
      { scene: "quay", width: "46%", left: "-26%", top: "calc(100% - 5rem)" },
    ],
  },
  {
    piece: "root",
    side: "l",
    kind: "Website · My startup",
    year: "2026",
    title: "EMRA",
    desc: "The home of EMRA, the creative technology studio I founded, working across graphic design, video, web and AI. A bold, type-led landing page with Lenis smooth scrolling, liquid \"goo\" navigation and buttons, sheet-style section transitions and a strip of the events we've worked with, plus a Cal.com booking flow built in so clients can book a call without leaving the page.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    link: {
      href: `${GH}/EMRA`,
      label: "View on GitHub",
    },
    shot: "/shots/emra.webp",
    scenes: [
      { scene: "pavilions", width: "66%", left: "-46%", bottom: "-2.5rem" },
      { scene: "heron", width: "72%", right: "-40%", top: "calc(100% - 15rem)" },
    ],
  },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const sstep = (t: number) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
/** where the bird's feet are in its pictures (bird-perch/fly.webp, 584×444), as shares */
const FEET = { x: 0.334, y: 0.671 };

type BirdState = { x: number; facing: number; flying: boolean };

/** something the bird flies around: a box, or (with mask) just the ink of a painting */
type Obstacle = { el: Element | null | undefined; pad: number; mask?: () => InkMask | null; flip?: boolean };

/** the planned flight: x of the bird's feet and its size, at every STEP px down the section from y0 */
type FlightPath = { y0: number; xs: Float32Array; ss: Float32Array };
const STEP = 12;
const COLS = 64;
/** how small the bird can tuck itself to slip through a narrow gap */
const SMALL = 0.6;
/** it keeps out of this share of the screen at either side, if it can */
const EDGE = 0.22;

/**
 * Plans the bird's way down the section so it never crosses a branch, a scene or
 * a card. The section is cut into rows STEP px apart and COLS lanes across; a
 * lane is shut in a row if the bird, there, would touch something, and tight
 * if it only fits once it has made itself smaller. Then the cheapest way down
 * is found row by row: it pays for flying close to things, for tucking in, for
 * nearing the screen edges, for swerving, and for being far from the perch at
 * the start and the landing spot at the end. null while a painting it needs is
 * still loading.
 */
function planFlight(
  sec: HTMLElement,
  obstacles: Obstacle[],
  from: { x: number; y: number },
  to: { x: number; y: number },
  bw: number,
  bh: number,
): FlightPath | null {
  const r = sec.getBoundingClientRect();
  const vw = sec.clientWidth;
  const n = Math.max(2, Math.ceil((to.y - from.y) / STEP) + 1);
  const margin = bw * 0.7 + 8,
    lane = (vw - 2 * margin) / (COLS - 1);
  const laneX = (i: number) => margin + i * lane;
  // 1 where the full-size bird would touch something, 2 where even the small one would
  const shut = new Uint8Array(n * COLS);
  const block = (x0: number, x1: number, y0: number, y1: number) => {
    for (const [k, mark] of [
      [1, 1],
      [SMALL, 2],
    ]) {
      // the bird's reach around its feet: wings above, tail and body either side
      const hw = bw * 0.68 * k,
        above = bh * 1.05 * k,
        below = bh * 0.45 * k;
      const j0 = Math.max(0, Math.ceil((y0 - below - from.y) / STEP)),
        j1 = Math.min(n - 1, Math.floor((y1 + above - from.y) / STEP));
      const i0 = Math.max(0, Math.ceil((x0 - hw - margin) / lane)),
        i1 = Math.min(COLS - 1, Math.floor((x1 + hw - margin) / lane));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) shut[j * COLS + i] = mark;
    }
  };

  for (const o of obstacles) {
    if (!o.el) continue;
    const b = o.el.getBoundingClientRect();
    if (b.width < 1 || b.height < 1) continue; // hidden (the scenes on small screens)
    const left = b.left - r.left,
      top = b.top - r.top;
    if (!o.mask) {
      block(left - o.pad, left + b.width + o.pad, top - o.pad, top + b.height + o.pad);
      continue;
    }
    const m = o.mask();
    if (!m) return null;
    const cx = (b.width * m.cell) / m.w,
      cy = (b.height * m.cell) / m.h;
    for (let row = 0; row < m.rows; row++) {
      const y0 = top + row * cy - o.pad,
        y1 = top + (row + 1) * cy + o.pad;
      // each run of inked cells along the row is one block
      for (let c = 0; c < m.cols; c++) {
        if (!m.on[row * m.cols + c]) continue;
        let e = c;
        while (e + 1 < m.cols && m.on[row * m.cols + e + 1]) e++;
        const a = o.flip ? m.cols - 1 - e : c,
          z = o.flip ? m.cols - 1 - c : e;
        block(left + a * cx - o.pad, left + (z + 1) * cx + o.pad, y0, y1);
        c = e;
      }
    }
  }

  // what each spot costs: a lot if it's shut, some if the bird has to tuck in,
  // a little for being near something, and more the closer it is to a screen edge
  const NEAR = 5;
  const edgeCost = new Float32Array(COLS);
  for (let i = 0; i < COLS; i++) {
    const e = Math.max(0, EDGE - Math.min(laneX(i), vw - laneX(i)) / vw) / EDGE;
    edgeCost[i] = e * e * 40;
  }
  const cost = new Float32Array(n * COLS);
  for (let j = 0; j < n; j++) {
    const row = j * COLS;
    for (let i = 0; i < COLS; i++) {
      if (shut[row + i] === 2) {
        cost[row + i] = 400;
        continue;
      }
      let d = 1;
      while (d < NEAR && (i - d < 0 || !shut[row + i - d]) && (i + d >= COLS || !shut[row + i + d])) d++;
      cost[row + i] = (shut[row + i] ? 18 : (NEAR - d) * 1.5) + edgeCost[i];
    }
  }
  for (let i = 0; i < COLS; i++) {
    cost[i] += (Math.abs(laneX(i) - from.x) / lane) * 0.3;
    cost[(n - 1) * COLS + i] += (Math.abs(laneX(i) - to.x) / lane) * 4;
  }

  // cheapest way down, at most two lanes sideways per row
  const best = new Float32Array(n * COLS),
    back = new Int8Array(n * COLS);
  best.set(cost.subarray(0, COLS));
  for (let j = 1; j < n; j++)
    for (let i = 0; i < COLS; i++) {
      let lo = Infinity,
        arg = 0;
      for (let d = -2; d <= 2; d++) {
        const k = i + d;
        if (k < 0 || k >= COLS) continue;
        const v = best[(j - 1) * COLS + k] + d * d * 0.8;
        if (v < lo) {
          lo = v;
          arg = d;
        }
      }
      best[j * COLS + i] = lo + cost[j * COLS + i];
      back[j * COLS + i] = arg;
    }
  let i = 0;
  for (let k = 1; k < COLS; k++) if (best[(n - 1) * COLS + k] < best[(n - 1) * COLS + i]) i = k;
  const xs = new Float32Array(n),
    tuck = new Float32Array(n);
  for (let j = n - 1; j >= 0; j--) {
    xs[j] = laneX(i);
    tuck[j] = shut[j * COLS + i] ? SMALL : 1;
    i += back[j * COLS + i];
  }
  // it tucks in a little before a tight spot and stays small until it's through
  const ss = new Float32Array(n);
  for (let j = 0; j < n; j++) {
    let m = 1;
    for (let k = Math.max(0, j - 6); k <= Math.min(n - 1, j + 6); k++) m = Math.min(m, tuck[k]);
    ss[j] = m;
  }
  // round off the corners, and the size changes
  for (const v of [xs, ss])
    for (let pass = 0; pass < 3; pass++) {
      const src = v.slice();
      for (let j = 0; j < n; j++) {
        let s = 0,
          c = 0;
        for (let k = Math.max(0, j - 3); k <= Math.min(n - 1, j + 3); k++, c++) s += src[k];
        v[j] = s / c;
      }
    }
  return { y0: from.y, xs, ss };
}

/** reads the path (xs or ss) at y down the section */
const pathAt = (p: FlightPath, v: Float32Array, y: number) => {
  const f = Math.min(v.length - 1, Math.max(0, (y - p.y0) / STEP));
  const j = Math.floor(f),
    k = Math.min(v.length - 1, j + 1);
  return v[j] + (v[k] - v[j]) * (f - j);
};

/** where the bird perches on the heading, and where it lands at the end (section coordinates) */
function birdEnds(sec: HTMLElement, perch: HTMLElement, landing: HTMLElement | null, bw: number) {
  const r = sec.getBoundingClientRect();
  // on the heading: at the end of the title, on top of the letters
  const t = perch.getBoundingClientRect();
  const p0 = { x: t.right - r.left - bw * 0.03, y: t.top - r.top + t.height * 0.12 };
  // on the landing card: towards its right end, on the top edge
  const c = landing?.getBoundingClientRect();
  const p1 = c ? { x: c.left - r.left + c.width * 0.72, y: c.top - r.top } : p0;
  return { p0, p1 };
}

/**
 * The bird sits on the heading, takes off as you scroll, flies down the
 * section with you (about two fifths of the way down the screen, along the
 * planned path that keeps clear of the branches, scenes and cards) and lands
 * on top of the last card. All positions are where its feet go, in section
 * coordinates.
 */
function moveBird(
  sec: HTMLElement,
  perch: HTMLElement,
  landing: HTMLElement | null,
  bird: HTMLElement,
  path: FlightPath | null,
  state: BirdState,
) {
  const r = sec.getBoundingClientRect();
  const vh = window.innerHeight;
  const bw = bird.offsetWidth,
    bh = bird.offsetHeight;
  const { p0, p1 } = birdEnds(sec, perch, landing, bw);

  // in flight: keeps up with the reader, along the path, with a gentle rise and fall
  const fy = -r.top + vh * 0.4;
  const fx = path ? pathAt(path, path.xs, fy) : p0.x;
  const bob = Math.sin(fy / 160) * bh * 0.06;

  const up = sstep((fy - p0.y) / (vh * 0.3)); // taking off from the heading
  const down = sstep((fy - (p1.y - vh * 0.55)) / (vh * 0.55)); // coming in to land
  let x = p0.x + (fx - p0.x) * up,
    y = p0.y + (fy + bob - p0.y) * up - Math.sin(up * Math.PI) * vh * 0.06; // a hop up as it leaves
  x += (p1.x - x) * down;
  y += (p1.y - y) * down - Math.sin(down * Math.PI) * vh * 0.04; // and a flare before it lands

  const flying = up > 0.02 && down < 0.98;
  if (flying && Math.abs(x - state.x) > 0.6) state.facing = x > state.x ? -1 : 1; // drawn facing left
  if (!flying) state.facing = 1;
  state.x = x;
  if (flying !== state.flying) {
    state.flying = flying;
    bird.toggleAttribute("data-flying", flying);
  }
  bird.style.translate = `${(x - bw * FEET.x).toFixed(1)}px ${(y - bh * FEET.y).toFixed(1)}px`;
  bird.style.setProperty("--facing", String(state.facing));
  // smaller through the tight spots; full size on the heading and the last card
  const size = path ? 1 - (1 - pathAt(path, path.ss, fy)) * up * (1 - down) : 1;
  bird.style.setProperty("--s", size.toFixed(3));
  // it fades in as the heading comes into view
  bird.style.opacity = String(clamp01((vh - perch.getBoundingClientRect().top) / (vh * 0.35)));
}

/**
 * After the "Work" section on d-a-d.gr: one passage per project. A pine branch
 * brushes itself in from one edge as the passage scrolls up, growing out along
 * the wood from where it joins the tree, and the project's card frames itself
 * on the other side. Sides alternate down the page.
 */
export default function Projects({ children }: { children?: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  const passages = useRef<(HTMLElement | null)[]>([]);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const sceneCanvases = useRef<(HTMLCanvasElement | null)[][]>([]);

  useEffect(() => {
    const els = passages.current,
      cvs = canvases.current,
      scv = sceneCanvases.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const branches = PROJECTS.map((p, i) => {
      const cv = cvs[i];
      return cv ? inkCanvas(cv, PIECES[p.piece].src) : null;
    });
    const scenes = PROJECTS.map((p, i) =>
      p.scenes.map((sc, j) => {
        const cv = scv[i]?.[j];
        return cv ? inkCanvas(cv, `/ink/scene-${sc.scene}.webp`) : null;
      }),
    );
    const all = [...branches, ...scenes.flat()];

    if (reduce) {
      all.forEach((b) => b?.draw(2));
      els.forEach((el) => el?.classList.add(styles.on));
      return () => all.forEach((b) => b?.dispose());
    }

    const sec = section.current,
      perch = title.current,
      bd = bird.current;
    // it lands on whatever is marked data-bird-landing (the Other projects card, passed in
    // as children); without one, on the last project's card
    const landing =
      sec?.querySelector<HTMLElement>("[data-bird-landing]") ??
      els[els.length - 1]?.querySelector<HTMLElement>(`.${styles.card}`) ??
      null;
    const birdState: BirdState = { x: -1, facing: 1, flying: false };
    // everything the bird keeps clear of: the branches' and scenes' ink, the cards, the intro
    const obstacles: Obstacle[] = [
      ...PROJECTS.map((p, i) => ({
        el: cvs[i],
        pad: 6,
        mask: () => branches[i]?.mask() ?? null,
        flip: p.side === "r",
      })),
      ...PROJECTS.flatMap((_, i) =>
        scenes[i].map((sc, j) => ({ el: scv[i]?.[j], pad: 6, mask: () => sc?.mask() ?? null })),
      ),
      ...els.map((el) => ({ el: el?.querySelector(`.${styles.card}`), pad: 22 })),
      ...(landing && !landing.classList.contains(styles.card) ? [{ el: landing, pad: 22 }] : []),
      // anything else passed in that it should fly round (the scenes by the Other projects card)
      ...Array.from(sec?.querySelectorAll("[data-bird-obstacle]") ?? [], (el) => ({ el, pad: 6 })),
      ...Array.from(sec?.querySelectorAll("header p") ?? [], (el) => ({ el, pad: 10 })),
    ];
    let path: FlightPath | null = null,
      replan = true;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (sec && perch && bd) {
        if (replan) {
          const bw = bd.offsetWidth,
            bh = bd.offsetHeight;
          const { p0, p1 } = birdEnds(sec, perch, landing, bw);
          path = planFlight(sec, obstacles, p0, { x: p1.x, y: p1.y - bh * 0.9 }, bw, bh);
          replan = !path; // a painting is still loading: try again next time
        }
        moveBird(sec, perch, landing, bd, path, birdState);
      }
      const vh = window.innerHeight;
      els.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top > vh * 1.1 || r.bottom < -vh * 0.1) return; // off screen: leave it as it is
        // 0 as the passage's top enters at the bottom, 1 once it's well up the screen
        const p = clamp01((vh * 1.05 - r.top) / (vh * 0.45 + r.height * 0.2));
        branches[i]?.draw(p * 1.05);
        // the scenes sketch themselves in once the card has framed itself
        const q = clamp01((p - 0.25) / 0.45) * 1.05;
        scenes[i].forEach((sc) => sc?.draw(q));
        if (p > 0.25) el.classList.add(styles.on);
        else if (p < 0.12) el.classList.remove(styles.on); // reset below the fold, so it replays
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // re-plan the flight whenever the layout moves (resizes, fonts arriving)
    const ro = new ResizeObserver(() => {
      replan = true;
      onScroll();
    });
    if (sec) ro.observe(sec);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      all.forEach((b) => b?.dispose());
    };
  }, []);

  return (
    <section ref={section} id="projects" className={styles.projects} aria-labelledby="projects-title">
      {/* a small ink bird: perched on the heading, flies down with you, lands on the Other projects card */}
      <div ref={bird} className={styles.bird} aria-hidden>
        <span className={styles.birdBody}>
          {/* wings for flight, brushed like the painting: the far one behind, the near one in front */}
          <svg className={`${styles.wing} ${styles.wingFar}`} viewBox="0 0 584 444">
            <path d="M226 92C250 30 300-46 372-104C352-40 320 20 270 98Z" />
            <path d="M236 98C280 40 340-14 420-58L414-48C346-2 290 54 250 106Z" />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.birdPerch} src="/ink/bird-perch.webp" alt="Ink painting of a small bird perched" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.birdFly} src="/ink/bird-fly.webp" alt="Ink painting of a small bird in flight" />
          <svg className={`${styles.wing} ${styles.wingNear}`} viewBox="0 0 584 444">
            <path d="M232 96C262 34 334-46 440-104C408-40 356 24 296 96Z" />
            <path d="M244 102C306 42 386-14 482-48L474-36C392 4 320 64 258 110Z" />
            <path d="M254 110C318 72 398 34 486 14L478 26C398 48 326 90 266 120Z" />
          </svg>
        </span>
      </div>
      <header className={styles.head}>
        <h2 id="projects-title" className={styles.title}>
          <span ref={title}>Things I&apos;ve built</span>
        </h2>
        <p className={styles.intro}>
          Most of these started as a question I couldn&apos;t let go of. Some I built on my own, one with a whole team,
          and every one of them taught me something new.
        </p>
      </header>

      {PROJECTS.map((p, i) => {
        const piece = PIECES[p.piece];
        return (
          <article
            key={p.title}
            ref={(el) => {
              passages.current[i] = el;
            }}
            className={`${styles.passage} ${p.side === "l" ? styles.fromLeft : styles.fromRight}`}
            style={{ "--bw": piece.w, "--ar": piece.ar } as React.CSSProperties}
            aria-labelledby={`project-${i}`}
          >
            <canvas
              ref={(el) => {
                canvases.current[i] = el;
              }}
              className={styles.branch}
              aria-hidden
            />
            <div className={styles.cardWrap}>
              {/* little towns and landscapes behind the card's corners */}
              {p.scenes.map((sc, j) => (
                <canvas
                  key={sc.scene}
                  ref={(el) => {
                    (sceneCanvases.current[i] ??= [])[j] = el;
                  }}
                  className={styles.scene}
                  style={{
                    width: sc.width,
                    left: sc.left,
                    right: sc.right,
                    top: sc.top,
                    bottom: sc.bottom,
                    aspectRatio: `${SCENES[sc.scene].w} / ${SCENES[sc.scene].h}`,
                  }}
                  aria-hidden
                />
              ))}
              <div className={styles.card}>
                {/* a sketched frame: hand-ruled lines that run past the corners */}
                <span className={`${styles.rule} ${styles.ruleT}`} aria-hidden />
                <span className={`${styles.rule} ${styles.ruleB}`} aria-hidden />
                <span className={`${styles.rule} ${styles.ruleL}`} aria-hidden />
                <span className={`${styles.rule} ${styles.ruleR}`} aria-hidden />
                <span className={`${styles.rule} ${styles.ruleM}`} aria-hidden />
                <div className={styles.media}>
                  <figure className={styles.laptop}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/ink/laptop-sketch.webp" alt="Pencil sketch of a laptop" />
                    <div className={styles.screen}>
                      {p.shot ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className={styles.shot} src={p.shot} alt={`Screenshot of ${p.title}`} decoding="async" />
                      ) : (
                        <span className={styles.screenName} aria-hidden>
                          {p.title}
                        </span>
                      )}
                    </div>
                  </figure>
                  <span className={`${styles.rule} ${styles.ruleS}`} aria-hidden />
                </div>
                <div className={styles.body}>
                  <p className={styles.kind}>
                    <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                    {p.kind}
                  </p>
                  <h3 id={`project-${i}`} className={styles.name}>
                    {p.title}
                  </h3>
                  <p className={styles.year}>{p.year}</p>
                  <p className={styles.desc}>{p.desc}</p>
                  <ul className={styles.tags}>
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.links}>
                  {p.study && (
                    <Link className={`${styles.link} ${styles.study}`} href={p.study}>
                      <span>Case study</span>
                      <span className={styles.arrow} aria-hidden>
                        →
                      </span>
                    </Link>
                  )}
                  <a className={styles.link} href={p.link.href} target="_blank" rel="noopener noreferrer">
                    <span>{p.link.label}</span>
                    <span className={styles.arrow} aria-hidden>
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      {children}
    </section>
  );
}
