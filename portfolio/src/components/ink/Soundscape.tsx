"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Soundscape.module.css";

/*
 * Ambient sound, off by default (browsers only allow audio after a tap anyway).
 *
 * One track plays per part of the page, picked from the scroll position:
 *   hero    while the hero is in view, before the mist starts to rise
 *   trans   from the first mist until the about painting has finished spilling
 *   whole   the rest of the page
 *   footer  once the footer fills half the screen
 *
 * Every track runs through its own Web Audio gain node (iOS ignores
 * audio.volume), and moves towards its target with setTargetAtTime, so a
 * zone change is always a slow crossfade. Tracks that have faded out are
 * paused; "whole" keeps its place, so it picks up where it left off.
 *
 * Looping: the files are continuous ambience that ends at full level, so a
 * plain loop restarts with a hard cut (plus the small gap MP3s leave at each
 * end). Each track has two players instead: a few seconds before the end the
 * second starts from the top and the two crossfade (equal power), so there is
 * no seam.
 * Nothing is downloaded until sound is turned on.
 */

type Zone = "hero" | "trans" | "whole" | "footer";

/*
 * The files are mastered at very different loudness (average level: hero -37 dB,
 * trans -22, whole -44, footer -52), so each level brings its track to about
 * -42 dB: soft, and even from one part of the page to the next. Raise or lower
 * them together to change the overall volume.
 */

type TrackSpec = { src: string; level: number; fadeIn: number; fadeOut: number; loopFade: number; restart?: boolean };
const TRACKS: Record<Zone, TrackSpec> = {
  hero: { src: "/audio/hero.mp3", level: 0.57, fadeIn: 2.5, fadeOut: 2.5, loopFade: 3 },
  trans: { src: "/audio/hero-to-about-trans.mp3", level: 0.12, fadeIn: 1.8, fadeOut: 4, loopFade: 2, restart: true },
  whole: { src: "/audio/whole.mp3", level: 0.7, fadeIn: 7, fadeOut: 3.5, loopFade: 6 },
  footer: { src: "/audio/footer.mp3", level: 1.3, fadeIn: 4, fadeOut: 3.5, loopFade: 8 },
};
const ZONES = Object.keys(TRACKS) as Zone[];
/** stage progress past which the mist has started to rise */
const MIST_FROM = 0.04;
/** master fade when sound is switched on or off, or the tab is hidden */
const MASTER_FADE = 1.2;

function currentZone(): Zone {
  const footer = document.getElementById("contact");
  if (footer && footer.getBoundingClientRect().top < window.innerHeight * 0.5) return "footer";
  const stage = document.querySelector<HTMLElement>("[data-hero-stage]");
  if (stage) {
    const r = stage.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    const p = run > 0 ? -r.top / run : 0;
    if (p < MIST_FROM) return "hero";
  }
  return document.documentElement.dataset.about === "ready" ? "whole" : "trans";
}

type Voice = { el: HTMLAudioElement; gain: GainNode };
type Track = {
  voices: [Voice, Voice];
  /** the voice currently carrying the track */
  cur: 0 | 1;
  /** a loop crossfade is under way (the other voice is still fading out) */
  xfade?: ReturnType<typeof setTimeout>;
  gain: GainNode;
  on: boolean;
  stopT?: ReturnType<typeof setTimeout>;
};
type Engine = { ctx: AudioContext; master: GainNode; tracks: Record<Zone, Track> };

/** equal-power fade curves, so a crossfade keeps the same loudness throughout */
const CURVE_IN = Float32Array.from({ length: 64 }, (_, i) => Math.sin(((i / 63) * Math.PI) / 2));
const CURVE_OUT = Float32Array.from({ length: 64 }, (_, i) => Math.cos(((i / 63) * Math.PI) / 2));

function createEngine(): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const tracks = {} as Engine["tracks"];
  for (const z of ZONES) {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(master);
    const voice = (level: number): Voice => {
      const el = new Audio(TRACKS[z].src);
      el.preload = "auto";
      el.crossOrigin = "anonymous";
      const g = ctx.createGain();
      g.gain.value = level;
      ctx.createMediaElementSource(el).connect(g).connect(gain);
      return { el, gain: g };
    };
    const t: Track = { voices: [voice(1), voice(0)], cur: 0, gain, on: false };
    // safety net: if a voice runs out before its crossfade (a throttled tab), carry on with the other
    for (const v of t.voices)
      v.el.addEventListener("ended", () => t.on && t.voices[t.cur] === v && loopOver(ctx, t, z, 0.3));
    tracks[z] = t;
  }
  return { ctx, master, tracks };
}

/** glide a gain to `to` over roughly `secs` */
function glide(e: Engine, g: GainNode, to: number, secs: number) {
  const now = e.ctx.currentTime;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now);
  g.gain.setTargetAtTime(to, now, secs / 4);
}

/** hand the track over to its other voice, started from the top, crossfading over `secs` */
function loopOver(ctx: AudioContext, t: Track, z: Zone, secs = TRACKS[z].loopFade) {
  const from = t.voices[t.cur];
  const to = t.voices[(t.cur = t.cur ? 0 : 1)];
  const now = ctx.currentTime;
  to.el.currentTime = 0;
  to.el.play().catch(() => {});
  for (const [v, curve] of [
    [to, CURVE_IN],
    [from, CURVE_OUT],
  ] as const) {
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setValueCurveAtTime(curve, now, secs);
  }
  clearTimeout(t.xfade);
  t.xfade = setTimeout(
    () => {
      t.xfade = undefined;
      from.el.pause();
    },
    secs * 1000 + 150,
  );
}

/** start the loop crossfade for any playing track that is close to its end */
function tickLoops(e: Engine) {
  for (const z of ZONES) {
    const t = e.tracks[z];
    const { el } = t.voices[t.cur];
    if (!t.on || t.xfade || el.paused || !el.duration) continue;
    if (el.currentTime >= el.duration - TRACKS[z].loopFade - 0.25) loopOver(e.ctx, t, z);
  }
}

function playTrack(t: Track) {
  t.voices[t.cur].el.play().catch(() => {});
  if (t.xfade) t.voices[t.cur ? 0 : 1].el.play().catch(() => {});
}

function pauseTrack(t: Track) {
  for (const v of t.voices) v.el.pause();
}

/** back to the top of the track, on one voice, with no crossfade in progress */
function rewind(e: Engine, t: Track) {
  clearTimeout(t.xfade);
  t.xfade = undefined;
  t.cur = 0;
  t.voices.forEach((v, i) => {
    v.el.pause();
    v.el.currentTime = 0;
    v.gain.gain.cancelScheduledValues(e.ctx.currentTime);
    v.gain.gain.value = i === 0 ? 1 : 0;
  });
}

function setZone(e: Engine, zone: Zone) {
  for (const z of ZONES) {
    const t = e.tracks[z];
    const want = z === zone;
    if (want === t.on) continue;
    t.on = want;
    clearTimeout(t.stopT);
    if (want) {
      if (TRACKS[z].restart && t.voices[t.cur].el.paused) rewind(e, t);
      playTrack(t);
      glide(e, t.gain, TRACKS[z].level, TRACKS[z].fadeIn);
    } else {
      glide(e, t.gain, 0, TRACKS[z].fadeOut);
      t.stopT = setTimeout(() => pauseTrack(t), TRACKS[z].fadeOut * 1000 + 400);
    }
  }
}

export default function Soundscape() {
  const [on, setOn] = useState(false);
  const engine = useRef<Engine | null>(null);

  useEffect(() => {
    if (!on) return;
    const e = (engine.current ??= createEngine());
    e.ctx.resume();
    glide(e, e.master, 1, MASTER_FADE);

    let raf = 0;
    let zone: Zone | null = null;
    const check = () => {
      raf = 0;
      const z = currentZone();
      if (z !== zone) setZone(e, (zone = z));
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    // the about painting flags itself ready on <html>, which scrolling alone won't notice
    const mo = new MutationObserver(kick);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-about"] });
    const onVisible = () => glide(e, e.master, document.hidden ? 0 : 1, MASTER_FADE);
    check();
    const loops = setInterval(() => tickLoops(e), 200);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(loops);
      mo.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      document.removeEventListener("visibilitychange", onVisible);
      // fade everything out, then pause; the next "on" fades back in where it left off
      glide(e, e.master, 0, MASTER_FADE);
      for (const z of ZONES) {
        const t = e.tracks[z];
        t.on = false;
        clearTimeout(t.stopT);
        t.stopT = setTimeout(
          () => {
            pauseTrack(t);
            t.gain.gain.cancelScheduledValues(0);
            t.gain.gain.value = 0;
          },
          MASTER_FADE * 1000 + 300,
        );
      }
    };
  }, [on]);

  return (
    <button
      type="button"
      data-intro
      className={`${styles.toggle} ${on ? styles.on : ""}`}
      onClick={() => setOn((v) => !v)}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
    >
      <span className={styles.bars} aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={styles.label} aria-hidden>
        Sound {on ? "on" : "off"}
      </span>
    </button>
  );
}
