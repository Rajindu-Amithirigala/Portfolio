"use client";

import { useEffect, useState } from "react";
import styles from "./InkNav.module.css";

// the CV lives in /public, so it is served from the site root
const CV_FILE = "Rajindu-Amithirigala-CV.pdf";
const CV_URL = `/${CV_FILE}`;

// same order as the CV
const links = [
  { label: "About", href: "#about" },
  { label: "Education", href: "#education" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

/** label that rolls up to a copy of itself on hover */
function Roll({ children }: { children: string }) {
  return (
    <span className={styles.roll} aria-label={children}>
      <span aria-hidden>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export default function InkNav() {
  const [open, setOpen] = useState(false);
  // past the very top, the bar gathers into a small floating pill of paper
  const [compact, setCompact] = useState(false);
  // the section on screen, so its link can stay underlined
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setCompact(y > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => !!el);
    const seen = new Map<Element, boolean>();
    // a section counts as current while it crosses a thin band across the middle of the screen
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        const hit = sections.find((s) => seen.get(s));
        setCurrent(hit ? `#${hit.id}` : null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`${styles.header} ${open ? styles.isOpen : ""} ${compact ? styles.compact : ""}`}>
      <nav className={styles.nav} aria-label="Primary">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className={`${styles.link} ${current === l.href ? styles.current : ""}`}
            aria-current={current === l.href ? "location" : undefined}
          >
            <Roll>{l.label}</Roll>
          </a>
        ))}
        <a href={CV_URL} download={CV_FILE} className={styles.contact}>
          <Roll>Download CV</Roll>
          <span className={styles.arrow} aria-hidden>
            ↓
          </span>
        </a>
      </nav>

      <button
        className={styles.burger}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        <span />
        <span />
      </button>

      {/* full-screen paper sheet that wipes open from the menu button */}
      <div className={styles.overlay} aria-hidden={!open}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.wash} src="/ink/far.webp" alt="" aria-hidden />
        <p className={styles.menuLabel}>Menu</p>
        <ul>
          {links.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: open ? `${0.2 + i * 0.05}s` : "0s" }}>
              <a href={l.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={CV_URL}
          download={CV_FILE}
          className={styles.cvItem}
          tabIndex={open ? 0 : -1}
          style={{ transitionDelay: open ? `${0.2 + links.length * 0.05}s` : "0s" }}
        >
          Download CV
          <span className={styles.arrow} aria-hidden>
            ↓
          </span>
        </a>
      </div>
    </header>
  );
}
