"use client";

import { useEffect, useRef } from "react";
import styles from "./Leadership.module.css";

/**
 * Leadership (a first sketch): the heading and a few numbers stay pinned on the
 * left while, on the right, a brush line draws itself down the page as you
 * scroll. Each role comes in, with a small vermilion stamp for its club, once
 * the line reaches it. Newest first; details from the CV.
 */

type Role = {
  /** the stamp: a short mark for the club or team */
  seal: string;
  role: string;
  org: string;
  when: string;
  note: string;
};

const ROLES: Role[] = [
  {
    seal: "RAS",
    role: "Vice Chairperson, Public Visibility",
    org: "Hacksphere26 · IEEE RAS of IIT",
    when: "Sep – Oct 2026",
    note: "Ran public visibility for the chapter's IEEEXtreme competition.",
  },
  {
    seal: "RAS",
    role: "Programme Vice Chairperson",
    org: "MicroMaze 3.0 · IEEE RAS of IIT",
    when: "Jul – Sep 2026",
    note: "Helped plan and run the programme for the chapter's robotics competition.",
  },
  {
    seal: "RAS",
    role: "Vice Chairperson, Public Visibility",
    org: "RobotNexus 3.0 · IEEE RAS of IIT",
    when: "May – Jul 2026",
    note: "Led the visibility for a national robotics event that reached 200+ participants: campaigns, workshops and outreach.",
  },
  {
    seal: "YO",
    role: "Project Manager",
    org: "YarnOS · Opti5 Labs",
    when: "2025 – now",
    note: "Run the Agile sprints and planning for our team project, and work with factory engineers on what the floor actually needs.",
  },
  {
    seal: "RAS",
    role: "Standing Committee Member",
    org: "IEEE RAS of IIT",
    when: "Oct 2025 – Oct 2026",
    note: "Picked for the committee after Vertex '25; designed the posters and visuals that got people to sign up.",
  },
  {
    seal: "RAS",
    role: "Vice Chairperson, Public Visibility",
    org: "Vertex '25 · IEEE RAS of IIT",
    when: "Nov 2025 – Jan 2026",
    note: "Made the content and campaigns that brought in partners and spread the word.",
  },
  {
    seal: "RC",
    role: "Public Visibility Lead",
    org: "Sally's Manor · Rotaract Club of IIT",
    when: "Aug – Nov 2025",
    note: "Led the promotion and creative content for a themed musical Halloween night.",
  },
  {
    seal: "XV",
    role: "Squad Member",
    org: "IIT Rugby",
    when: "2025 – now",
    note: "Play for IIT in a 12-member competitive squad, which keeps building my discipline, teamwork and communication.",
  },
];

const STATS = [
  { n: "4", label: "IEEE events as Vice Chair" },
  { n: "200+", label: "participants reached for RobotNexus 3.0" },
  { n: "12", label: "players in the IIT rugby squad" },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export default function Leadership() {
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const ol = list.current,
      path = line.current;
    if (!ol || !path) return;
    const items = Array.from(ol.querySelectorAll<HTMLElement>(`.${styles.item}`));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.style.setProperty("--p", "1");
      items.forEach((it) => it.classList.add(styles.on));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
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
    };
  }, []);

  return (
    <section id="leadership" className={styles.leadership} aria-labelledby="leadership-title">
      <div className={styles.inner}>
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
            <path
              d="M10 0 C14 110 6 230 10 340 S14 560 9 690 S6 880 10 1000"
            />
          </svg>

          <ol ref={list} className={styles.list}>
            {ROLES.map((r, i) => (
              <li key={i} className={styles.item}>
                <span className={styles.seal} aria-hidden>
                  {r.seal}
                </span>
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
