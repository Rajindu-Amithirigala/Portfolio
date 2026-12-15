"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Education.module.css";

/* oldest first; the step labels on the left light up as each one is reached */
const SCHOOLS = [
  {
    step: "2016",
    dates: "Aug 2016 – May 2024",
    title: "GCE Ordinary Level",
    place: "Carey College, Colombo",
    about:
      "Eight years at Carey College, finishing the GCE Ordinary Level examinations with 7 A passes and 2 B passes.",
    logo: { src: "/logos/carey.webp", alt: "Carey College Colombo crest", w: 160, h: 160, size: 56 },
  },
  {
    step: "2024",
    dates: "Sep 2024 – Sep 2025",
    title: "Foundation Certificate in Computing",
    place: "Informatics Institute of Technology (IIT), Colombo",
    about:
      "A year-long programme laying the groundwork for university-level computing, completed with a Distinction and leading straight into the BEng at IIT.",
    logo: { src: "/logos/iit.webp", alt: "Informatics Institute of Technology logo", w: 384, h: 160, size: 46 },
  },
  {
    step: "2025",
    dates: "Sep 2025 – May 2029 (expected)",
    title: "BEng (Hons) Software Engineering",
    place: "University of Westminster, via IIT, Colombo",
    about:
      "Coursework spans Data Structures and Algorithms, Object Oriented Programming, Practical Machine Learning, Database Systems, and Software Engineering Principles and Practice. Beyond the classroom, represents IIT as a member of its rugby team.",
    logo: { src: "/logos/westminster.webp", alt: "University of Westminster logo", w: 508, h: 120, size: 30 },
  },
];

/*
 * The falling bloom: where the lowest bloom sits inside the about flower drawing
 * (centre and width, as fractions of the drawing), and where it floats on the pond.
 */
const BLOOM = { cx: 0.5055, cy: 0.5717, w: 0.3095 };
const POND = { cx: 0.5, cy: 0.05, w: 0.27 }; // centre sits high, so its base rests at the ripples' centre
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export default function Education() {
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const section = useRef<HTMLElement>(null);
  const pond = useRef<HTMLDivElement>(null);
  const faller = useRef<HTMLImageElement>(null);
  const [shown, setShown] = useState<boolean[]>(() => SCHOOLS.map(() => false));

  useEffect(() => {
    const els = items.current.filter((el): el is HTMLLIElement => !!el);
    // reveal each entry as it comes up the screen; hide it again once it drops
    // back below the screen (scrolling up), so it reveals again next time
    const io = new IntersectionObserver(
      (entries) => {
        setShown((prev) => {
          const next = [...prev];
          for (const e of entries) {
            const i = els.indexOf(e.target as HTMLLIElement);
            if (e.isIntersecting) next[i] = true;
            else if (e.boundingClientRect.top > 0) next[i] = false;
          }
          return next;
        });
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // the bloom falls from the about flower to the pond as the section scrolls in
  useEffect(() => {
    const sec = section.current,
      pd = pond.current,
      fl = faller.current;
    if (!sec || !pd || !fl) return;
    const html = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      html.setAttribute("data-bloom-fallen", "");
      pd.classList.add(styles.landed);
      return () => html.removeAttribute("data-bloom-fallen");
    }
    let raf = 0;
    let wasLanded = false;
    const update = () => {
      raf = 0;
      const src = document.querySelector<HTMLElement>("[data-bloom-source]");
      if (!src) return;
      const vh = window.innerHeight;
      // 0 when the section's top is at the bottom of the screen, 1 when it's a quarter down
      const f = clamp01((vh * 0.95 - sec.getBoundingClientRect().top) / (vh * 0.7));

      if (f > 0) html.setAttribute("data-bloom-fallen", "");
      else html.removeAttribute("data-bloom-fallen");
      const isLanded = f >= 1;
      if (isLanded !== wasLanded) {
        wasLanded = isLanded;
        pd.classList.toggle(styles.landed, isLanded); // runs the ripples when it lands
      }
      if (f <= 0 || isLanded) {
        fl.style.visibility = "hidden";
        return;
      }

      const a = src.getBoundingClientRect();
      const b = pd.getBoundingClientRect();
      const sx = a.left + a.width * BLOOM.cx,
        sy = a.top + a.height * BLOOM.cy,
        sw = a.width * BLOOM.w;
      const ex = b.left + b.width * POND.cx,
        ey = b.top + b.height * POND.cy,
        ew = b.width * POND.w;
      const e = smooth(f);
      // drifts side to side and turns as it falls, settling straight onto the water
      const drift = Math.sin(f * Math.PI * 2.2) * Math.min(70, window.innerWidth * 0.05) * (1 - f);
      const x = sx + (ex - sx) * e + drift;
      const y = sy + (ey - sy) * e;
      const w = sw + (ew - sw) * e;
      const rot = Math.sin(f * Math.PI * 3) * 26 * (1 - f);
      fl.style.visibility = "visible";
      fl.style.width = `${w.toFixed(2)}px`;
      fl.style.transform = `translate(${(x - w / 2).toFixed(2)}px, ${(y - (w * 261) / 225 / 2).toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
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
      html.removeAttribute("data-bloom-fallen");
    };
  }, []);

  const lit = shown.lastIndexOf(true);

  return (
    <section ref={section} id="education" className={styles.education} aria-labelledby="education-title">
      <div className={styles.inner}>
        <div className={styles.lead}>
          <h2 className={styles.title} id="education-title">
            Learning the craft
          </h2>
          <p className={styles.intro}>
            From school in Colombo to a software engineering degree: the path so far, one step at a time.
          </p>
          <ol className={styles.steps} aria-hidden>
            {SCHOOLS.map((s, i) => (
              <li key={s.step} className={i <= lit ? styles.lit : ""}>
                <span className={styles.dot} />
                {s.step}
              </li>
            ))}
          </ol>

          {/* the pond the bloom lands on: ripples spread when it lands, and stay */}
          <div ref={pond} className={styles.pond} aria-hidden>
            <svg className={styles.water} viewBox="0 0 875 301" preserveAspectRatio="none">
              <g className={styles.rings}>
                <ellipse cx="437.5" cy="125" rx="420" ry="110" />
                <ellipse cx="437.5" cy="125" rx="290" ry="74" />
                <ellipse cx="437.5" cy="125" rx="165" ry="40" />
              </g>
              <g className={styles.ripples}>
                <ellipse cx="437.5" cy="125" rx="420" ry="110" />
                <ellipse cx="437.5" cy="125" rx="420" ry="110" />
                <ellipse cx="437.5" cy="125" rx="420" ry="110" />
              </g>
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ink/bloom.webp" alt="Ink painting of a single blossom" className={styles.reflection} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ink/bloom.webp" alt="Ink painting of a single blossom" className={styles.floating} />
          </div>
        </div>

        <ul className={styles.list}>
          {SCHOOLS.map((s, i) => (
            <li
              key={s.title}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={`${styles.item} ${shown[i] ? styles.shown : ""}`}
            >
              <span className={styles.rule} aria-hidden />
              <p className={styles.dates}>{s.dates}</p>
              <h3 className={styles.itemTitle}>{s.title}</h3>
              <p className={styles.place}>{s.place}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.logo.src}
                alt={s.logo.alt}
                width={s.logo.w}
                height={s.logo.h}
                loading="lazy"
                className={styles.logo}
                style={{ height: s.logo.size }}
              />
              <p className={styles.points}>{s.about}</p>
            </li>
          ))}
        </ul>
        <span className={styles.end} aria-hidden />
      </div>

      {/* the bloom on its way down (fixed, moved from the scroll handler) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={faller}
        src="/ink/bloom.webp"
        alt="Ink painting of a single blossom"
        className={styles.faller}
        aria-hidden
      />
    </section>
  );
}
