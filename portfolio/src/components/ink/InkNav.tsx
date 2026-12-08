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
  { label: "Leadership", href: "#leadership" },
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

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`${styles.header} ${open ? styles.isOpen : ""}`}>
      <nav className={styles.nav} aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} className={styles.link}>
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

      {/* full-screen menu that spreads open like an ink blot */}
      <div className={styles.overlay} aria-hidden={!open}>
        <svg className={styles.defs} aria-hidden>
          <filter id="ink-bleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="60" />
          </filter>
        </svg>
        <div className={styles.blot} />
        <ul>
          {links.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: open ? `${0.25 + i * 0.05}s` : "0s" }}>
              <a href={l.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                {l.label}
              </a>
            </li>
          ))}
          <li style={{ transitionDelay: open ? `${0.25 + links.length * 0.05}s` : "0s" }}>
            <a href={CV_URL} download={CV_FILE} className={styles.cvItem} tabIndex={open ? 0 : -1}>
              Download CV ↓
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
