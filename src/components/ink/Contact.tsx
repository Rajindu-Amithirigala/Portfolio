"use client";

import { useEffect, useRef, useState } from "react";
import { getCalApi } from "@calcom/embed-react";
import styles from "./Contact.module.css";

/**
 * Contact: one clean card. The ways to reach me on the left (emails, where I am,
 * links as small round icons); a plain form on the right with filled fields and a
 * full-width send button, and a call to book under it. The wanderer stands beside
 * the card on wide screens. It posts to /api/contact; if mail isn't set up there
 * (or the send fails), it offers the same message in the visitor's own mail app
 * instead, already filled in.
 */

const EMAIL = "rajinduamithirigala2007@gmail.com";
const EMAILS = [
  { label: "Personal", address: EMAIL },
  { label: "EMRA", address: "emra.creativetech@gmail.com" },
];
const CV_FILE = "Rajindu-Amithirigala-CV.pdf";
const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com/Rajindu-Amithirigala" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rajindu-amithirigala" },
];

/* Cal.com: "Book a call" opens the 30-minute booking calendar in a pop-up over the
   page. For privacy, nothing is loaded from Cal.com until someone reaches for the
   button (hover or focus warms it up; the click opens it), so visitors who never
   book never contact Cal.com at all. */
const CAL_LINK = "rajindu-amithirigala-patxuw/30min";
const CAL_URL = `https://cal.com/${CAL_LINK}`;
const CAL_NAMESPACE = "book-a-call";
let calReady: ReturnType<typeof getCalApi> | null = null;
function loadCal() {
  calReady ??= getCalApi({ namespace: CAL_NAMESPACE }).then((cal) => {
    // styled to the site: light, with the vermilion as its brand colour
    cal("ui", {
      theme: "light",
      cssVarsPerTheme: { light: { "cal-brand": "#9e3226" }, dark: { "cal-brand": "#9e3226" } },
      hideEventTypeDetails: false,
      layout: "month_view",
    });
    return cal;
  });
  return calReady;
}
async function openCal() {
  try {
    const cal = await loadCal();
    cal("modal", { calLink: CAL_LINK, config: { layout: "month_view" } });
  } catch {
    calReady = null;
    window.open(CAL_URL, "_blank", "noopener,noreferrer"); // the embed couldn't load: the booking page itself
  }
}

/* pencil marks round the card, in a 1000×600 box stretched over it (strokes keep their width) */
const SKETCH: { d: string; o: number; divider?: boolean }[] = [
  // second passes along the edges, a little off the frame and not the whole way
  { d: "M-12 -5 C 200 -7, 420 -3, 640 -6", o: 0.35 },
  { d: "M1005 90 C 1003 260, 1006 420, 1004 612", o: 0.3 },
  { d: "M1012 605 C 800 603, 560 607, 320 604", o: 0.35 },
  { d: "M-5 520 C -3 380, -6 200, -4 -14", o: 0.28 },
  // hatching off the lower-left corner
  { d: "M-26 596 L -8 578", o: 0.45 },
  { d: "M-26 610 L -2 586", o: 0.45 },
  { d: "M-22 622 L 6 594", o: 0.4 },
  { d: "M-12 628 L 12 604", o: 0.32 },
  // and off the upper-right one
  { d: "M992 -4 L 1014 -26", o: 0.45 },
  { d: "M1000 6 L 1026 -20", o: 0.42 },
  { d: "M1010 14 L 1030 -6", o: 0.35 },
  // a registration cross by the top-left corner
  { d: "M-32 -22 L -14 -22", o: 0.5 },
  { d: "M-23 -31 L -23 -13", o: 0.5 },
  // a faint, slightly wavering line between the two columns
  { d: "M452 70 C 449 200, 455 330, 451 460 S 452 520, 450 540", o: 0.22, divider: true },
];

/* the small round link icons */
const ICONS = {
  GitHub: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  ),
  LinkedIn: (
    <path d="M6.94 5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.3 8.4h3.4V20H3.3V8.4Zm5.6 0h3.26v1.58h.05c.45-.86 1.56-1.77 3.22-1.77 3.44 0 4.07 2.26 4.07 5.2V20h-3.4v-5.9c0-1.4-.03-3.22-1.96-3.22-1.97 0-2.27 1.54-2.27 3.12V20H8.9V8.4Z" />
  ),
  CV: <path d="M11 3h2v10.17l3.59-3.58L18 11l-6 6-6-6 1.41-1.41L11 13.17V3ZM5 19h14v2H5v-2Z" />,
};

/* a field's pencil box, in a 100×100 box stretched over it (strokes keep their width):
   the four sides running a little past the corners, and a fainter second pass on two */
const BOX = [
  { d: "M-2.5 0.4 C 30 -0.4, 70 0.9, 102.5 0", o: 1 },
  { d: "M100 -7 C 100.5 30, 99.6 70, 100.2 106", o: 1 },
  { d: "M103 100 C 70 100.7, 30 99.4, -1.5 100.3", o: 1 },
  { d: "M0 104 C -0.4 70, 0.4 30, 0 -5", o: 0.8 },
  { d: "M3 3.5 C 25 2.6, 45 3.8, 60 3", o: 0.35 },
  { d: "M97 97 C 80 97.8, 62 96.8, 48 97.4", o: 0.35 },
];
function SketchBox() {
  return (
    <svg className={styles.sketchBox} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {BOX.map((b, i) => (
        <path key={i} d={b.d} style={{ opacity: b.o }} />
      ))}
    </svg>
  );
}

/** a button label that rolls up to a second copy of itself on hover */
function Roll({ label }: { label: string }) {
  return (
    <span className={styles.roll}>
      <span>{label}</span>
      <span aria-hidden>{label}</span>
    </span>
  );
}

type Status = "idle" | "sending" | "sent" | "fallback" | "error";
type Fields = { name: string; email: string; message: string };

/** Colombo's time right now, ticking each minute (empty until mounted, so the server and browser agree) */
function useColomboTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Contact() {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const time = useColomboTime();


  // reveal as it comes up the screen; reset once it drops back below, so it replays
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setOn(true);
        else if (e.boundingClientRect.top > 0) setOn(false);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const mailto = () => {
    const subject = `A message from ${fields.name || "your portfolio"}`;
    const body = `${fields.message}\n\n${fields.name}${fields.email ? ` <${fields.email}>` : ""}`;
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copy = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(address);
      setTimeout(() => setCopied((c) => (c === address ? null : c)), 1800);
    } catch {
      window.location.assign(`mailto:${address}`);
    }
  };

  const update = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    if (status === "error" || status === "fallback") setStatus("idle");
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const website = (new FormData(e.currentTarget).get("website") as string) ?? "";
    // the same checks as the server, so most mistakes show without a round trip
    const er: typeof errors = {};
    if (!fields.name.trim()) er.name = "Please add your name.";
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(fields.email.trim())) er.email = "Please add an email I can reply to.";
    if (fields.message.trim().length < 10) er.message = "A few more words, please.";
    setErrors(er);
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, website }),
      });
      if (res.ok) {
        setStatus("sent");
        setFields({ name: "", email: "", message: "" });
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        setStatus("idle");
      } else if (res.status === 503) setStatus("fallback");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section ref={section} id="contact" className={`${styles.contact} ${on ? styles.on : ""}`} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <div className={styles.card}>
          {/* the hand-ruled pencil frame, as round the project cards, drawn in one line after another */}
          <span className={`${styles.rule} ${styles.ruleT}`} aria-hidden />
          <span className={`${styles.rule} ${styles.ruleR}`} aria-hidden />
          <span className={`${styles.rule} ${styles.ruleB}`} aria-hidden />
          <span className={`${styles.rule} ${styles.ruleL}`} aria-hidden />
          {/* looser pencil marks over it: second passes along the edges, hatching at two
              corners, a registration cross, and a faint line between the columns */}
          <svg className={styles.sketch} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
            {SKETCH.map((m, i) => (
              <path
                key={i}
                d={m.d}
                pathLength={1}
                className={m.divider ? styles.divider : undefined}
                style={{ opacity: m.o, transitionDelay: `${0.9 + i * 0.05}s` }}
              />
            ))}
          </svg>

          <div className={styles.info}>
            <h2 id="contact-title" className={styles.title}>
              Get in touch
            </h2>
            <p className={styles.intro}>A project, a role, or an idea worth thinking through: I&apos;ll get back to you.</p>

            <dl className={styles.details}>
              {EMAILS.map((m) => (
                <div key={m.address} className={styles.detail}>
                  <dt>{m.label} email</dt>
                  <dd>
                    <a className={styles.email} href={`mailto:${m.address}`}>
                      {m.address}
                    </a>
                    <button
                      type="button"
                      className={styles.copy}
                      onClick={() => copy(m.address)}
                      aria-label={copied === m.address ? `Copied ${m.address}` : `Copy ${m.address}`}
                      aria-live="polite"
                    >
                      {copied === m.address ? "Copied" : "Copy"}
                    </button>
                  </dd>
                </div>
              ))}
              <div className={styles.detail}>
                <dt>Based in</dt>
                <dd>
                  Colombo, Sri Lanka
                  <span className={styles.time}>{time ? `${time} local time · UTC+05:30` : "UTC+05:30"}</span>
                </dd>
              </div>
              <div className={styles.detail}>
                <dt>Find me</dt>
                <dd className={styles.icons}>
                  {ELSEWHERE.map((l) => (
                    <a
                      key={l.label}
                      className={styles.icon}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={l.label}
                      title={l.label}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden>
                        {ICONS[l.label as keyof typeof ICONS]}
                      </svg>
                    </a>
                  ))}
                  <a className={styles.icon} href={`/${CV_FILE}`} download={CV_FILE} aria-label="Download my CV" title="Download my CV">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      {ICONS.CV}
                    </svg>
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className={styles.formSide}>
            {status === "sent" ? (
              <div className={styles.thanks} role="status">
                <p className={styles.thanksTitle}>Thank you, your message is on its way.</p>
                <p className={styles.thanksText}>I read every message and usually reply within a couple of days.</p>
                <button type="button" className={styles.again} onClick={() => setStatus("idle")}>
                  Write another
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={submit} noValidate>
                <div className={styles.row}>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Your name</span>
                    <span className={styles.box}>
                      <input
                        className={errors.name ? styles.bad : ""}
                        name="name"
                        autoComplete="name"
                        maxLength={100}
                        placeholder="Your full name"
                        value={fields.name}
                        onChange={update("name")}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? "contact-name-err" : undefined}
                      />
                      <SketchBox />
                    </span>
                    {errors.name && (
                      <span id="contact-name-err" className={styles.err}>
                        {errors.name}
                      </span>
                    )}
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Email address</span>
                    <span className={styles.box}>
                      <input
                        className={errors.email ? styles.bad : ""}
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        maxLength={200}
                        placeholder="Your email address"
                        value={fields.email}
                        onChange={update("email")}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "contact-email-err" : undefined}
                      />
                      <SketchBox />
                    </span>
                    {errors.email && (
                      <span id="contact-email-err" className={styles.err}>
                        {errors.email}
                      </span>
                    )}
                  </label>
                </div>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Message</span>
                  <span className={styles.box}>
                    <textarea
                      className={errors.message ? styles.bad : ""}
                      name="message"
                      rows={6}
                      maxLength={5000}
                      placeholder="Write something…"
                      value={fields.message}
                      onChange={update("message")}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "contact-message-err" : undefined}
                    />
                    <SketchBox />
                  </span>
                  {errors.message && (
                    <span id="contact-message-err" className={styles.err}>
                      {errors.message}
                    </span>
                  )}
                </label>

                {/* for bots only: hidden from people and from screen readers */}
                <label className={styles.trap} aria-hidden>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>

                {/* the same buttons as the footer's Back to top: dark and square, the label rolls on hover */}
                <div className={styles.buttons}>
                  <button type="submit" className={`${styles.btn} ${styles.send}`} disabled={status === "sending"}>
                    <Roll label={status === "sending" ? "Sending…" : "Send message"} />
                    <span className={styles.arrow} aria-hidden>
                      →
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.book}`}
                    onPointerEnter={() => void loadCal().catch(() => (calReady = null))}
                    onFocus={() => void loadCal().catch(() => (calReady = null))}
                    onClick={openCal}
                  >
                    <Roll label="Book a call" />
                    <span className={styles.arrow} aria-hidden>
                      ↗
                    </span>
                  </button>
                </div>

                <div className={styles.live} aria-live="polite">
                  {status === "fallback" && (
                    <p className={styles.notice}>
                      The form can&apos;t send right now.{" "}
                      <a href={mailto()}>Open it in your mail app instead</a>, already written.
                    </p>
                  )}
                  {status === "error" && (
                    <p className={styles.notice}>
                      Something went wrong sending that. Try again, or <a href={mailto()}>send it from your mail app</a>.
                    </p>
                  )}
                </div>

                <p className={styles.note}>
                  Your details are only used to reply to you, and aren&apos;t stored on this site.{" "}
                  <a href="/privacy">Privacy notice</a>
                </p>
              </form>
            )}
          </div>
        </div>

        {/* beside the card: a figure with an umbrella walking off under a red sun */}
        <div className={styles.art} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ink/wanderer.webp" alt="" width={784} height={1131} decoding="async" />
        </div>
      </div>
    </section>
  );
}
