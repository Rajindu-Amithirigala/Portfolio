"use client";

import { useEffect, useRef } from "react";
import styles from "./Skills.module.css";
import { inkCanvas } from "./inkPainting";

const GROUPS: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Python", "Java", "JavaScript", "TypeScript", "SQL", "HTML / CSS", "Bash"] },
  {
    label: "Web",
    items: ["React", "Next.js", "Tailwind CSS", "Vite", "Framer Motion", "Node.js", "Spring Boot", "REST APIs"],
  },
  {
    label: "Data & ML",
    items: ["Pandas", "NumPy", "scikit-learn", "Ensemble models", "Matplotlib", "Jupyter", "Colab", "Conda"],
  },
  { label: "Vision & desktop", items: ["OpenCV", "MediaPipe", "Tkinter"] },
  { label: "Databases", items: ["MySQL", "MariaDB"] },
  {
    label: "Tools",
    items: [
      "Git",
      "GitHub",
      "Docker",
      "Kubernetes",
      "Kali Linux",
      "Visual Studio",
      "IntelliJ IDEA",
      "PyCharm",
      "Figma",
      "Photoshop",
    ],
  },
  { label: "Ways of working", items: ["Agile", "AI-assisted development"] },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * A hanging scroll that arrives rolled up and unrolls as you scroll: the section
 * is a tall runway with a sticky stage, and scroll progress drives --o (0 shut, 1 open).
 * The rollers part from the middle, their wood grain turning as the paper comes off them.
 */
export default function Skills() {
  const section = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const painting = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sec = section.current,
      el = scroll.current,
      cv = painting.current;
    if (!sec || !el || !cv) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // the boat painting (mist, river, boat, fisherman, reflection) draws itself
    // in step with the scroll opening
    const boat = inkCanvas(cv, "/ink/boat.webp");
    boat.draw(reduce ? 2 : 0);

    if (reduce) {
      el.style.setProperty("--o", "1");
      return () => boat.dispose();
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? clamp01(-r.top / run) : 1;
      const o = smoothstep(0.1, 0.72, p);
      el.style.setProperty("--o", o.toFixed(4));
      // the painting starts a little before the stage pins (a quarter screen early)
      // and finishes just before the scroll is fully open
      const early = run > 0 ? (-r.top + window.innerHeight * 0.25) / run : 1;
      boat.draw(smoothstep(0, 0.7, early) * 1.06);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      boat.dispose();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={section} id="skills" className={styles.skills} aria-labelledby="skills-title">
      <div className={styles.pin}>
        <div className={styles.lead}>
          <p className={styles.eyebrow}>Skills</p>
          <h2 id="skills-title" className={styles.title}>
            Tools of the trade
          </h2>
          <p className={styles.intro}>
            What I reach for when an idea needs building, from data pipelines and models to the web. Off the screen:
            leading a team, talking to people, and keeping a lot of things moving at once.
          </p>
          {/* a fisherman on still water, brushed in as the scroll unrolls */}
          <canvas ref={painting} className={styles.painting} aria-hidden />
        </div>

        <div ref={scroll} className={styles.scroll}>
          <div className={styles.paper}>
            <dl className={styles.sheet}>
              {GROUPS.map((g) => (
                <div key={g.label} className={styles.group}>
                  <dt>{g.label}</dt>
                  <dd>
                    {g.items.map((it, i) => (
                      <span key={it}>
                        {/* the dot stays with the word before it, so a line never starts with one */}
                        <span className={styles.item}>
                          {it}
                          {i < g.items.length - 1 && (
                            <span className={styles.dot} aria-hidden>
                              ·
                            </span>
                          )}
                        </span>
                        {i < g.items.length - 1 && " "}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={`${styles.roller} ${styles.top}`} aria-hidden>
            <span className={styles.rod} />
          </div>
          <div className={`${styles.roller} ${styles.bottom}`} aria-hidden>
            <span className={styles.rod} />
          </div>
        </div>
      </div>
    </section>
  );
}
