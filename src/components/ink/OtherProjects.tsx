"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./OtherProjects.module.css";
import { inkCanvas } from "./inkPainting";

/* two ink scenes behind the box's lower corners, as round the project cards:
   temples on misty peaks at the bottom left, a waterfall between cliffs at the
   bottom right. Kept low, clear of the heron that hangs below the last project
   card above. They brush themselves in as the box comes up the screen. */
const SCENES = [
  { src: "/ink/scene-peaks.webp", cls: "scenePeaks" },
  { src: "/ink/scene-cascade.webp", cls: "sceneCascade" },
] as const;
/**
 * Other projects: the smaller things, after the main project passages. One big
 * card in the project cards' style (a lighter sheet, hand-ruled pencil lines
 * running past the corners, strokes gone over again), with the heading at the
 * top, a ruled line under it, and a small ruled box for each project inside.
 * Each box is marked with a vermilion seal that's pressed in (filled) on hover.
 * The card's frame draws in first, then the boxes ink in as they come up.
 */

const GH = "https://github.com/Rajindu-Amithirigala";

type Other = {
  title: string;
  kind: string;
  desc: string;
  tags: string[];
  link?: { href: string; label: string };
};

const OTHERS: Other[] = [
  {
    title: "This portfolio",
    kind: "Website · 2026",
    desc: "The site you're on: a walk through an old Japanese and Chinese village in ink, where each scene brushes itself in as you scroll and mist drifts between sections.",
    tags: ["Next.js", "React", "TypeScript", "Canvas"],
    link: { href: `${GH}/Portfolio`, label: "View on GitHub" },
  },
  {
    title: "CashEase",
    kind: "Desktop app · 2025",
    desc: "A weekly cash manager: log what you spend, watch the balance update as you go, and get a warning before it runs low, with charts that break the spending down.",
    tags: ["Python", "Tkinter", "Pandas"],
    link: { href: `${GH}/CashEase-Cash_Management_Application`, label: "View on GitHub" },
  },
  {
    title: "EcoLoop",
    kind: "Web platform · SDG 12",
    desc: "A student platform for responsible consumption at IIT and Westminster, with practical guides, campus sustainability events and a simulator of everyday choices.",
    tags: ["Team project", "Sustainability"],
  },
  {
    title: "Flight Data Analysis",
    kind: "Data analysis · Visualisation",
    desc: "Reads airport departure records and reports on them: total flights, counts per airline, delays and destinations, plus histograms of departures through the day.",
    tags: ["Python", "Data visualisation"],
  },
  {
    title: "Car Rental API",
    kind: "Backend · REST API",
    desc: "A Spring Boot API for a multi-city rental company: each vehicle type prices its own rate, clashing bookings are rejected, and a young-driver surcharge can be toggled.",
    tags: ["Java", "Spring Boot", "REST", "Swagger"],
  },
  {
    title: "War",
    kind: "Game · Command line",
    desc: "The classic two-player card game in the terminal: a shuffled 52-card deck, battle after battle, and a war whenever the cards tie, until one player takes all.",
    tags: ["Python"],
  },
];

export default function OtherProjects() {
  const list = useRef<HTMLOListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [cardOn, setCardOn] = useState(false);
  const sceneCanvases = useRef<(HTMLCanvasElement | null)[]>([]);

  // the scenes draw in with the scroll, from when the box's top nears the
  // bottom of the screen until it's well up it
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const paintings = SCENES.map((s, i) => {
      const cv = sceneCanvases.current[i];
      return cv ? inkCanvas(cv, s.src) : null;
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paintings.forEach((p) => p?.draw(2));
      return () => paintings.forEach((p) => p?.dispose());
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return; // off screen: leave it
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.9)));
      paintings.forEach((pt, i) => pt?.draw(Math.max(0, (p - 0.1 - i * 0.12) / 0.65) * 1.05));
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
      paintings.forEach((p) => p?.dispose());
    };
  }, []);
  const [shown, setShown] = useState<boolean[]>(() => OTHERS.map(() => false));

  // each entry inks in as it comes up the screen; it resets once it drops back
  // below the screen, so it replays
  useEffect(() => {
    const els = Array.from(list.current?.children ?? []);
    const io = new IntersectionObserver(
      (entries) =>
        setShown((prev) => {
          const next = [...prev];
          for (const e of entries) {
            const i = els.indexOf(e.target);
            if (e.isIntersecting) next[i] = true;
            else if (e.boundingClientRect.top > 0) next[i] = false;
          }
          return next;
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    // the big card's frame
    const cardIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setCardOn(true);
        else if (e.boundingClientRect.top > 0) setCardOn(false);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    if (card.current) cardIo.observe(card.current);
    return () => {
      io.disconnect();
      cardIo.disconnect();
    };
  }, []);

  return (
    <section id="other-projects" className={styles.others} aria-labelledby="other-projects-title">
      <div className={styles.inner}>
        <div className={styles.cardWrap}>
          {SCENES.map((s, i) => (
            <canvas
              key={s.src}
              ref={(el) => {
                sceneCanvases.current[i] = el;
              }}
              className={`${styles.scene} ${styles[s.cls]}`}
              data-bird-obstacle=""
              aria-hidden
            />
          ))}
          <div ref={card} className={`${styles.card} ${cardOn ? styles.cardOn : ""}`} data-bird-landing="">
            {/* the big card's hand-ruled frame, and the line under the heading */}
            <span className={`${styles.frame} ${styles.frameT}`} aria-hidden />
            <span className={`${styles.frame} ${styles.frameR}`} aria-hidden />
            <span className={`${styles.frame} ${styles.frameB}`} aria-hidden />
            <span className={`${styles.frame} ${styles.frameL}`} aria-hidden />

            <header className={styles.head}>
              <h2 id="other-projects-title" className={styles.title}>
                Other projects
              </h2>
              <span className={`${styles.frame} ${styles.frameM}`} aria-hidden />
            </header>

            <ol ref={list} className={styles.list}>
              {OTHERS.map((p, i) => (
                <li key={p.title} className={`${styles.item} ${shown[i] ? styles.on : ""}`}>
                  {/* the box's own lighter ruled frame */}
                  <span className={`${styles.rule} ${styles.ruleT}`} aria-hidden />
                  <span className={`${styles.rule} ${styles.ruleR}`} aria-hidden />
                  <span className={`${styles.rule} ${styles.ruleB}`} aria-hidden />
                  <span className={`${styles.rule} ${styles.ruleL}`} aria-hidden />
                  {/* the number, on a little hanging scroll: rolled up on its thread until the
                      box comes into view, then it unrolls downward to show it */}
                  <span className={styles.seal} aria-hidden>
                    <span className={styles.sheet}>
                      <span className={styles.num}>
                        {String(i + 1)
                          .padStart(2, "0")
                          .split("")
                          .map((d, k) => (
                            <span key={k}>{d}</span>
                          ))}
                      </span>
                    </span>
                    <span className={styles.roller} />
                  </span>
                  <div className={styles.body}>
                    <p className={styles.kind}>{p.kind}</p>
                    <h3 className={styles.name}>
                      <span>{p.title}</span>
                    </h3>
                    <p className={styles.desc}>{p.desc}</p>
                    <div className={styles.foot}>
                      <ul className={styles.tags} aria-label="Built with">
                        {p.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <div className={styles.linkRow}>
                        {p.link && (
                          <a className={styles.link} href={p.link.href} target="_blank" rel="noopener noreferrer">
                            {p.link.label}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
