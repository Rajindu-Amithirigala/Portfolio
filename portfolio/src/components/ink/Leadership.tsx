"use client";

import { useEffect, useId, useRef } from "react";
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
  when: string;
  note: string;
};

const ROLES: Role[] = [
  {
    role: "Vice Chairperson, Public Visibility",
    org: "Hacksphere26 · IEEE RAS of IIT",
    when: "Sep – Oct 2026",
    note: "Ran public visibility for the chapter's IEEEXtreme competition.",
  },
  {
    role: "Programme Vice Chairperson",
    org: "MicroMaze 3.0 · IEEE RAS of IIT",
    when: "Jul – Sep 2026",
    note: "Helped plan and run the programme for the chapter's robotics competition.",
  },
  {
    role: "Vice Chairperson, Public Visibility",
    org: "RobotNexus 3.0 · IEEE RAS of IIT",
    when: "May – Jul 2026",
    note: "Led the visibility for a national robotics event that reached 200+ participants: campaigns, workshops and outreach.",
  },
  {
    role: "Project Manager",
    org: "YarnOS · Opti5 Labs",
    when: "2025 – now",
    note: "Run the Agile sprints and planning for our team project, and work with factory engineers on what the floor actually needs.",
  },
  {
    role: "Standing Committee Member",
    org: "IEEE RAS of IIT",
    when: "Oct 2025 – Oct 2026",
    note: "Picked for the committee after Vertex '25; designed the posters and visuals that got people to sign up.",
  },
  {
    role: "Vice Chairperson, Public Visibility",
    org: "Vertex '25 · IEEE RAS of IIT",
    when: "Nov 2025 – Jan 2026",
    note: "Made the content and campaigns that brought in partners and spread the word.",
  },
  {
    role: "Public Visibility Lead",
    org: "Sally's Manor · Rotaract Club of IIT",
    when: "Aug – Nov 2025",
    note: "Led the promotion and creative content for a themed musical Halloween night.",
  },
  {
    role: "Squad Member",
    org: "IIT Rugby",
    when: "2025 – now",
    note: "Play for IIT in a 12-member competitive squad, which keeps building my discipline, teamwork and communication.",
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

export default function Leadership() {
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<SVGSVGElement>(null);
  const section = useRef<HTMLElement>(null);
  const artBox = useRef<HTMLDivElement>(null);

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
      path.style.setProperty("--p", "1");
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
      // the brush tip sits about three quarters down the screen; at the very
      // bottom of the page it runs to the end, so the last role always shows
      const end = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      const tip = end ? r.height + 1 : vh * 0.76 - r.top;
      path.style.setProperty("--p", clamp01(tip / r.height).toFixed(4));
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
    <section ref={section} id="leadership" className={styles.leadership} aria-labelledby="leadership-title">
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
          <p className={styles.eyebrow}>Leadership</p>
          <h2 id="leadership-title" className={styles.title}>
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
          {/* the brush line: drawn down the list as you scroll */}
          <svg ref={line} className={styles.line} viewBox="0 0 20 1000" preserveAspectRatio="none" aria-hidden>
            <path d="M10 0 C14 110 6 230 10 340 S14 560 9 690 S6 880 10 1000" />
          </svg>

          <ol ref={list} className={styles.list}>
            {ROLES.map((r, i) => (
              <li key={i} className={styles.item}>
                <Lantern />
                <p className={styles.when}>{r.when}</p>
                <h3 className={styles.role}>{r.role}</h3>
                <p className={styles.org}>{r.org}</p>
                <p className={styles.note}>{r.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
