"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./Leadership.module.css";
import { inkCanvas } from "./inkPainting";

/**
 * Leadership (a first sketch): the heading and a few numbers stay pinned on the
 * left, with a drawing of lanterns hanging from a leafy branch (ink, with
 * vermilion tassels) beside them like a hanging scroll; it grows down from the
 * top as the section arrives. On the right, a brush line draws itself down
 * the page as you scroll. Each role comes in, with a little paper lantern hung
 * on the line, once the line reaches it. Newest first; details from the CV.
 */

type Role = {
  role: string;
  org: string;
  when?: string;
  note: string;
  /** a photo from the event: its file in /events, its size, and where to centre the crop */
  photo?: { src: string; alt: string; w: number; h: number; pos?: string };
  /** logos set in a row just under the organisation's name, each shown `rem` tall */
  marks?: Mark[];
};

type Mark = { src: string; alt: string; w: number; h: number; rem: number };
/* the IIT IEEE Student Branch and IEEE RAS lockup, for the chapter's roles */
const IEEE_MARK: Mark = { src: "/logos/ieee-ras-iit.webp", alt: "IIT IEEE Student Branch and IEEE Robotics & Automation Society", w: 900, h: 148, rem: 2.9 };
const SB_MARK: Mark = { src: "/logos/ieee-sb-iit.webp", alt: "IIT IEEE Student Branch", w: 993, h: 150, rem: 2.2 };

const ROLES: Role[] = [
  {
    role: "Founder",
    org: "Emra",
    when: "Now",
    note: "Founded Emra, a startup creating the next generation of digital experiences across web design and development, graphic design, video editing and AI/ML.",
    marks: [{ src: "/logos/emra-mark.webp", alt: "The EMRA logo", w: 150, h: 132, rem: 1.72 }],
  },
  {
    role: "Head of Cybersecurity",
    org: "Opti5 Labs",
    when: "Now",
    note: "Lead cybersecurity at Opti5 Labs, keeping the startup's products, systems and data secure.",
    marks: [{ src: "/logos/opti5labs.webp", alt: "The Opti5 Labs logo", w: 365, h: 400, rem: 2.85 }],
  },
  {
    role: "Vice Chairperson, Public Visibility",
    org: "Hacksphere26 · IEEE RAS of IIT",
    when: "Sep – Oct 2026",
    note: "Ran public visibility for the chapter's IEEEXtreme competition.",
    marks: [SB_MARK, IEEE_MARK],
    photo: { src: "/events/hacksphere.webp", alt: "Four Hacksphere26 organisers in front of the sponsor wall", w: 1280, h: 960, pos: "50% 0%" },
  },
  {
    role: "Programme Vice Chairperson",
    org: "MicroMaze 3.0 · IEEE RAS of IIT",
    when: "Jul – Sep 2026",
    note: "Helped plan and run the programme for the chapter's robotics competition.",
    marks: [IEEE_MARK],
    photo: { src: "/events/micromaze.webp", alt: "The MicroMaze 3.0 organising team in front of the sponsor wall", w: 1280, h: 960 },
  },
  {
    role: "Vice Chairperson, Public Visibility",
    org: "RobotNexus 3.0 · IEEE RAS of IIT",
    when: "May – Jul 2026",
    note: "Led the visibility for a national robotics event that reached 200+ participants: campaigns, workshops and outreach.",
    marks: [IEEE_MARK],
    photo: { src: "/events/robotnexus.webp", alt: "A selfie with RobotNexus 3.0 participants in a lecture hall", w: 1280, h: 960, pos: "50% 40%" },
  },
  {
    role: "Project Manager",
    org: "YarnOS · Opti5 Labs",
    when: "2025 – now",
    note: "Run the Agile sprints and planning for our team project, and work with factory engineers on what the floor actually needs.",
    marks: [{ src: "/logos/yarnos.webp", alt: "The YarnOS logo", w: 802, h: 150, rem: 1.27 }],
    photo: { src: "/events/yarnos.webp", alt: "The YarnOS team at their exhibition stand", w: 1280, h: 854, pos: "50% 30%" },
  },
  {
    role: "Standing Committee Member",
    org: "IEEE RAS of IIT",
    when: "Oct 2025 – Oct 2026",
    note: "Picked for the committee after Vertex '25; designed the posters and visuals that got people to sign up.",
    marks: [IEEE_MARK],
    photo: { src: "/events/standing-committee.webp", alt: "The IEEE RAS of IIT standing committee in a group photo", w: 1079, h: 815 },
  },
  {
    role: "Vice Chairperson, Public Visibility",
    org: "Vertex '25 · IEEE RAS of IIT",
    when: "Nov 2025 – Jan 2026",
    note: "Made the content and campaigns that brought in partners and spread the word.",
    marks: [IEEE_MARK],
    photo: { src: "/events/vertex.webp", alt: "The Vertex '25 organising team under the hall's chandelier", w: 1280, h: 826, pos: "50% 100%" },
  },
  {
    role: "Public Visibility Lead",
    org: "Sally's Manor · Rotaract Club of IIT",
    when: "Aug – Nov 2025",
    note: "Led the promotion and creative content for a themed musical Halloween night.",
    marks: [{ src: "/logos/rotaract-iit.webp", alt: "Rotaract Club of Informatics Institute of Technology", w: 596, h: 220, rem: 2.17 }],
  },
  {
    role: "Squad Member",
    org: "IIT Rugby",
    when: "2025 – now",
    note: "Play for IIT in a 12-member competitive squad, which keeps building my discipline, teamwork and communication.",
    marks: [
      { src: "/logos/iit-sports.webp", alt: "IIT Sports", w: 432, h: 220, rem: 1.95 },
      { src: "/logos/iit-rugby.webp", alt: "IIT Rugby", w: 110, h: 184, rem: 2.25 },
    ],
    photo: { src: "/events/rugby.webp", alt: "The IIT rugby squad on the pitch with their trophy", w: 1280, h: 960, pos: "50% 62%" },
  },
  {
    role: "Memberships",
    org: "IEEE · IEEE Robotics & Automation Society",
    note: "A member of IEEE, the world's largest technical professional organisation, and of its Robotics & Automation Society, including the society's student chapter at IIT.",
    marks: [
      { src: "/logos/ieee.webp", alt: "The IEEE logo", w: 700, h: 205, rem: 1.85 },
      { src: "/logos/ieee-ras.webp", alt: "The IEEE Robotics & Automation Society logo", w: 700, h: 241, rem: 2.7 },
    ],
  },
  {
    role: "Student Leader",
    org: "Carey College, Colombo",
    when: "School years",
    note: "Served as a Student Prefect, helping keep the school running day to day, and as a Club Secretary, organising meetings, records and events.",
    marks: [{ src: "/logos/carey.webp", alt: "The Carey College crest", w: 160, h: 160, rem: 1.95 }],
  },
];

const STATS = [
  { n: "4", label: "IEEE events as Vice Chair" },
  { n: "200+", label: "participants reached for RobotNexus 3.0" },
  { n: "250+", label: "chapter registrations driven for IEEEXtreme '26" },
];

/** the site's vermilion (the lantern tassels, the dates), for the drawing's cords and tassels */
const VERMILION: [number, number, number] = [158, 50, 38];

/* the lantern's paper body: a squat round, its outline gently scalloped where
   the paper bellies out between the ribs (viewBox 0 0 40 64, centre 20,25) */
const LANTERN_BODY = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const k = 1 + 0.028 * Math.abs(Math.cos(8 * t)) - 0.014;
    pts.push(`${(20 + Math.sin(t) * 16.2 * k).toFixed(2)},${(25 - Math.cos(t) * 13.4 * k).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();
/* ribs: meridians from cap to cap, bowing out with the body */
const LANTERN_RIBS = [-0.82, -0.55, -0.27, 0, 0.27, 0.55, 0.82]
  .map((f) => `M${20 + f * 5.6} 12.2Q${(20 + f * 21).toFixed(2)} 25 ${20 + f * 5.6} 37.8`)
  .join("");

/** a red paper lantern for the line, after the user's lantern picture: black caps,
    scalloped vermilion-orange paper with fine ribs, a bead and tassel, and a warm
    light inside that comes on when it lands */
function Lantern() {
  const id = useId().replace(/:/g, "");
  return (
    <span className={styles.lantern} aria-hidden>
      <svg viewBox="0 0 40 64">
        <defs>
          <radialGradient id={`lp${id}`} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#e0663a" />
            <stop offset="0.6" stopColor="#c8452a" />
            <stop offset="1" stopColor="#8f2a1d" />
          </radialGradient>
          <radialGradient id={`lg${id}`} cx="0.5" cy="0.52" r="0.5">
            <stop offset="0" stopColor="#ffe08a" stopOpacity="1" />
            <stop offset="0.45" stopColor="#ffb44d" stopOpacity="0.75" />
            <stop offset="1" stopColor="#f26a2e" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`lc${id}`}>
            <path d={LANTERN_BODY} />
          </clipPath>
        </defs>
        <path className={styles.lanternCord} d="M20 0V6.6" />
        <path className={styles.lanternHook} d="M20 6.6a1.5 1.5 0 1 1 0 3" />
        <path className={styles.lanternCap} d="M14.6 9.6h10.8l1.6 3.2H13z" />
        <path d={LANTERN_BODY} fill={`url(#lp${id})`} />
        <g clipPath={`url(#lc${id})`}>
          <ellipse className={styles.lanternGlow} cx="20" cy="25" rx="17" ry="15" fill={`url(#lg${id})`} />
          <path className={styles.lanternRib} d={LANTERN_RIBS} />
          <path className={styles.lanternBand} d="M3.6 18.5Q20 15.4 36.4 18.5M3.6 31.5Q20 34.6 36.4 31.5" />
        </g>
        <path className={styles.lanternEdge} d={LANTERN_BODY} />
        <path className={styles.lanternCap} d="M13 37.2h14l-1.6 3.2H14.6z" />
        <path className={styles.lanternCord} d="M20 40.4V44" />
        <circle className={styles.lanternBead} cx="20" cy="45.2" r="1.7" />
        <path className={styles.lanternCap} d="M17.6 47h4.8l0.6 2.2h-6z" />
        <path
          className={styles.lanternTassel}
          d="M17.4 49.4L16.6 62.4M18.5 49.4L18.2 63.2M19.6 49.4V63.6M20.7 49.4L21 63.4M21.8 49.4L22.4 63M22.8 49.4L23.6 62.2"
        />
      </svg>
    </span>
  );
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ---------- the red cord the lanterns hang from ----------
   Drawn to fit the list: it passes through each lantern's hook (so they all hang on
   it), bows gently to alternate sides between them, and twists into a small loop in
   a couple of the longer stretches. At the foot it ends in a knot, a bead and a
   tassel. Built as one smooth curve through these points (Catmull-Rom to Bézier). */
const CORD_W = 36; // the svg's width in px; the lanterns hang at its middle
const CORD_X = CORD_W / 2;
const CORD_END = 130; // room below the last lantern for the knot, bead and tassel

type Pt = [number, number];
function smooth(pts: Pt[]) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
/** the cord's path through the lanterns' hooks (their y positions), ending at `end` */
function cordPath(hooks: number[], end: number) {
  const x = CORD_X;
  const pts: Pt[] = [[x, 0]];
  const stops = [...hooks, end];
  let prev = 0;
  stops.forEach((y, i) => {
    const len = y - prev;
    const side = i % 2 ? -1 : 1;
    const mid = prev + len / 2;
    if (len > 60) {
      if ((i === 2 || i === 7) && len > 180) {
        // a small loop: out to one side, curling back over itself, then on down
        const s = side;
        pts.push([x + s * 10, mid - 60], [x + s * 20, mid - 12], [x + s * 6, mid + 14], [x - s * 10, mid - 2], [x + s * 1, mid - 20], [x + s * 13, mid + 6], [x + s * 8, mid + 52]);
      } else {
        const a = Math.min(11, len * 0.05);
        pts.push([x + side * a, prev + len * 0.35], [x - side * a * 0.45, prev + len * 0.72]);
      }
    }
    pts.push([x, y]);
    prev = y;
  });
  return smooth(pts);
}
/** the knot at the cord's end: four looped petals round a little square, as in a
    Chinese button knot, then a bead and a tassel */
function CordEnd({ y }: { y: number }) {
  const petal = "M0 0 C -2.5 -3, -7.5 -7.5, -5 -10.5 C -2.5 -13.5, 2.5 -13.5, 5 -10.5 C 7.5 -7.5, 2.5 -3, 0 0";
  return (
    <g transform={`translate(${CORD_X} ${y + 15}) scale(1.4)`}>
      {[45, 135, 225, 315].map((r) => (
        <path key={r} className={styles.cord} d={petal} transform={`rotate(${r})`} />
      ))}
      <path className={styles.cordFine} d="M-2.4 -2.4H2.4V2.4H-2.4Z" />
      <path className={styles.cord} d="M0 11 V24" />
      <circle className={styles.cordBead} cx="0" cy="27.5" r="3.4" />
      <path className={styles.cordFine} d="M-2.2 31.4h4.4l0.5 2.6h-5.4z" />
      <path
        className={styles.cordTassel}
        d="M-2.4 34 Q-4 46 -7.5 58 M-1.4 34 Q-2.2 47 -4 60 M-0.4 34 Q-0.6 48 -1 61 M0.6 34 Q1 48 1.8 60 M1.6 34 Q2.8 46 5 58 M2.6 34 Q4.4 44 7.8 55"
      />
    </g>
  );
}

export default function Leadership() {
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<SVGSVGElement>(null);
  const section = useRef<HTMLElement>(null);
  const artBox = useRef<HTMLDivElement>(null);
  // the cord's shape, measured from where the lanterns sit
  const [cord, setCord] = useState<{ h: number; d: string; end: number } | null>(null);
  // drawing it along its length: the mask stroke that uncovers the cord, the knot at
  // its foot, and a table of how far along the cord it has reached each depth (so a
  // loop that doubles back is drawn the whole way round, not uncovered all at once)
  const reveal = useRef<SVGPathElement>(null);
  const knot = useRef<SVGGElement>(null);
  const table = useRef<{ lens: number[]; reach: number[]; total: number } | null>(null);
  const maskId = `cord${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = reveal.current;
    if (!cord || !el) return;
    const total = el.getTotalLength();
    const lens: number[] = [],
      reach: number[] = [];
    let deepest = 0;
    for (let l = 0; l <= total; l += 3) {
      deepest = Math.max(deepest, el.getPointAtLength(l).y);
      lens.push(l);
      reach.push(deepest);
    }
    // inside a loop the cord climbs back up, so its depth stalls; spread each loop's
    // length over the scroll either side of it, so the loop is drawn round steadily
    const PAD = 60;
    for (let i = 1; i < reach.length; i++) {
      if (reach[i] > reach[i - 1]) continue;
      let e = i;
      while (e + 1 < reach.length && reach[e + 1] <= reach[i - 1]) e++;
      if (lens[e] - lens[i] > 12) {
        let a = i - 1,
          b = e + 1;
        while (a > 0 && reach[a] > reach[i - 1] - PAD) a--;
        while (b < reach.length - 1 && reach[b] < reach[i - 1] + PAD) b++;
        const y0 = reach[a],
          y1 = reach[b];
        for (let k = a; k <= b; k++) reach[k] = y0 + ((y1 - y0) * (lens[k] - lens[a])) / (lens[b] - lens[a]);
      }
      i = e;
    }
    table.current = { lens, reach, total };
    el.style.strokeDasharray = `${total} ${total}`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) drawCord(Infinity);
    else window.dispatchEvent(new Event("scroll")); // draw it to where the page is
  }, [cord]);

  /** draw the cord down to depth `y` (in its own px), following it round its twists */
  function drawCord(y: number) {
    const t = table.current,
      el = reveal.current;
    if (!t || !el) return;
    let len = t.total;
    if (y < t.reach[t.reach.length - 1]) {
      let lo = 0,
        hi = t.reach.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (t.reach[mid] < y) lo = mid + 1;
        else hi = mid;
      }
      len = t.lens[lo];
    }
    el.style.strokeDashoffset = `${t.total - Math.max(0, len)}`;
    knot.current?.classList.toggle(styles.knotOn, len >= t.total - 1);
  }

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const measure = () => {
      const items = Array.from(ol.querySelectorAll<HTMLElement>(`.${styles.item}`));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      // a lantern hangs 0.6rem above its item; the svg starts 0.4rem below the list's top
      const hooks = items.map((it) => ol.offsetTop + it.offsetTop - rem);
      const end = ol.offsetTop + ol.offsetHeight + rem * 1.5;
      setCord({ h: end + CORD_END, d: cordPath(hooks, end), end });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const ol = list.current,
      path = line.current,
      sec = section.current,
      box = artBox.current;
    if (!ol || !path || !sec || !box) return;
    // the drawing in layers that move separately: the branch, and each string of lanterns
    // (ink, plus vermilion for the tassels and beads); each canvas names its file in data-src
    const art = Array.from(box.querySelectorAll<HTMLCanvasElement>("canvas[data-src]")).map((cv) =>
      inkCanvas(cv, cv.dataset.src!, cv.dataset.red !== undefined ? VERMILION : undefined),
    );
    const items = Array.from(ol.querySelectorAll<HTMLElement>(`.${styles.item}`));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawCord(Infinity);
      items.forEach((it) => it.classList.add(styles.on));
      art.forEach((a) => a.draw(2));
      return () => art.forEach((a) => a.dispose());
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      // the drawing grows in over the first screen or so of the section
      const d = clamp01((vh * 0.9 - sec.getBoundingClientRect().top) / (vh * 1.1));
      art.forEach((a) => a.draw(d * 1.04));
      const r = ol.getBoundingClientRect();
      const sr = path.getBoundingClientRect();
      // the cord's tip sits about nine tenths down the screen; at the very
      // bottom of the page it runs to the end, so the last role always shows
      const end = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      const tip = end ? r.height + 1 : vh * 0.92 - r.top;
      drawCord(end ? Infinity : vh * 0.92 - sr.top);
      items.forEach((it) => {
        const y = it.offsetTop + 12;
        if (tip > y) it.classList.add(styles.on);
        else if (tip < y - vh * 0.3) it.classList.remove(styles.on); // reset well below, so it replays
      });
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
      art.forEach((a) => a.dispose());
    };
  }, []);

  return (
    <section ref={section} id="experience" className={styles.leadership} aria-labelledby="experience-title">
      <div className={styles.inner}>
        {/* lanterns hanging from a leafy branch: ink, with a vermilion layer for the tassels and beads */}
        <div className={styles.art} aria-hidden>
          {/* the branch bobs gently; each string of lanterns hangs from it and swings on its own */}
          <div ref={artBox} className={styles.bough}>
            <canvas data-src="/ink/lanterns-branch.webp" />
            <div className={`${styles.string} ${styles.stringL}`}>
              <canvas data-src="/ink/lanterns-left.webp" />
              <canvas data-src="/ink/lanterns-left-red.webp" data-red="" />
            </div>
            <div className={`${styles.string} ${styles.stringR}`}>
              <canvas data-src="/ink/lanterns-right.webp" />
              <canvas data-src="/ink/lanterns-right-red.webp" data-red="" />
            </div>
          </div>
        </div>

        <header className={styles.head}>
          <h2 id="experience-title" className={styles.title}>
            Out in front, and in the middle of the team.
          </h2>
          <p className={styles.intro}>
            A lot of what I&apos;ve learned didn&apos;t come from a screen: running events with IEEE, keeping a project
            team moving, and holding the line on a rugby pitch.
          </p>
          <dl className={styles.stats}>
            {STATS.map((s) => (
              <div key={s.label} className={styles.stat}>
                <dt>{s.label}</dt>
                <dd>{s.n}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className={styles.path}>
          {/* the red cord the lanterns hang from: drawn down the list as you scroll,
              ending in a knot, a bead and a tassel */}
          <svg
            ref={line}
            className={styles.line}
            width={CORD_W}
            height={cord?.h ?? 0}
            viewBox={`0 0 ${CORD_W} ${cord?.h ?? 1}`}
            style={{ height: cord?.h ?? 0 }}
            aria-hidden
          >
            {cord && (
              <>
                <defs>
                  {/* uncovers the cord along its length as it's drawn */}
                  <mask id={maskId} maskUnits="userSpaceOnUse" x={-60} y={-20} width={CORD_W + 120} height={cord.h + 40}>
                    <path ref={reveal} className={styles.cordReveal} d={cord.d} />
                  </mask>
                </defs>
                <g mask={`url(#${maskId})`}>
                  {/* twisted silk: a red cord, darker twist marks along it, and a fine lit strand */}
                  <path className={styles.cord} d={cord.d} />
                  <path className={styles.cordTwist} d={cord.d} />
                  <path className={styles.cordShine} d={cord.d} />
                </g>
                <g ref={knot} className={styles.knot}>
                  <CordEnd y={cord.end} />
                </g>
              </>
            )}
          </svg>

          <ol ref={list} className={styles.list}>
            {ROLES.map((r, i) => (
              <li key={i} className={styles.item}>
                <Lantern />
                {r.when && <p className={styles.when}>{r.when}</p>}
                <h3 className={styles.role}>{r.role}</h3>
                <p className={styles.org}>{r.org}</p>
                {r.marks && (
                  <span className={styles.marks}>
                    {r.marks.map((m) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={m.src}
                        className={styles.mark}
                        src={m.src}
                        alt={m.alt}
                        width={m.w}
                        height={m.h}
                        decoding="async"
                        style={{ height: `${m.rem}rem` }}
                      />
                    ))}
                  </span>
                )}
                <p className={styles.note}>{r.note}</p>
                {r.photo && (
                  <figure className={styles.frame}>
                    {/* a dark wooden frame with a cream mat, the photo set in it */}
                    <span className={styles.mat}>
                      <span className={styles.print}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={r.photo.src}
                          alt={r.photo.alt}
                          width={r.photo.w}
                          height={r.photo.h}
                          decoding="async"
                          style={r.photo.pos ? { objectPosition: r.photo.pos } : undefined}
                        />
                      </span>
                    </span>
                  </figure>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
