"use client";

import { useEffect, useRef, useState } from "react";
import { inkCanvas } from "@/components/ink/inkPainting";

/** the artist's seal, pressed on once the painting is done (position and width as % of the painting) */
type Seal = { src: string; left: number; top: number; width: number };

/**
 * An ink painting (one of the site's scenes, or any encoded painting by src)
 * painting itself in once it comes into view, straight to finished when
 * reduced motion is asked for. A seal, if given, is pressed on at the end.
 */
export default function InkScene({
  scene,
  src,
  seal,
  className,
  label,
}: {
  scene?: string;
  src?: string;
  seal?: Seal;
  className?: string;
  /** a description, for a painting that means something; scenes are decorative */
  label?: string;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const file = src ?? `/ink/scene-${scene}.webp`;

  useEffect(() => {
    const el = cv.current;
    if (!el) return;
    const ink = inkCanvas(el, file);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (still) {
          ink.draw(1.05);
          setDone(true);
          return;
        }
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 3200);
          ink.draw(1.05 * (1 - Math.pow(1 - k, 2.2))); // quick to start, slow to settle
          if (k < 1) raf = requestAnimationFrame(step);
          else setDone(true);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      ink.dispose();
    };
  }, [file]);

  const canvas = <canvas ref={cv} className={seal ? undefined : className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
  if (!seal) return canvas;
  return (
    <span className={className} style={{ position: "relative" }}>
      {canvas}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={seal.src}
        alt=""
        aria-hidden
        style={{
          position: "absolute",
          left: `${seal.left}%`,
          top: `${seal.top}%`,
          width: `${seal.width}%`,
          opacity: done ? 0.92 : 0,
          scale: done ? "1" : "1.25",
          transition: "opacity 0.5s ease, scale 0.5s cubic-bezier(0.3, 1.6, 0.5, 1)",
        }}
      />
    </span>
  );
}
