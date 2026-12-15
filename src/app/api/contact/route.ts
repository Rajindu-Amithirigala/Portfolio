/**
 * Privacy: nothing sent here is stored. There's no database and nothing is
 * logged; the message goes straight on to the inbox and is gone from the server.
 * The only trace kept is for the flood limit below: a one-way, salted hash of
 * the sender's address (never the address itself), held in memory for 15
 * minutes at most. The salt is random per server start, so the hashes can't be
 * matched against anything else.
 *
 * The contact form's mail drop. Validates the message, drops anything the bots
 * filled in (the hidden "website" field), and sends it on through Resend's HTTP
 * API (no SDK needed) to the inbox in CONTACT_TO, with Reply-To set to the
 * sender so a reply goes straight back to them.
 *
 * Set in the environment (e.g. .env.local, and the host's settings):
 *   RESEND_API_KEY  required; without it this answers 503 and the form falls
 *                   back to opening the visitor's own mail app
 *   CONTACT_TO      optional, defaults to the personal address below
 *   CONTACT_FROM    optional, defaults to Resend's shared test sender, which can
 *                   only deliver to the Resend account's own address
 */

const DEFAULT_TO = "rajinduamithirigala2007@gmail.com";
const DEFAULT_FROM = "Portfolio contact <onboarding@resend.dev>";
const TOPICS = ["A project", "A role", "Just saying hi"] as const;
const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/* a light per-sender limit, so a script can't flood the inbox: 5 a quarter hour.
   In memory, so it resets on a cold start; enough for a personal site. */
const SALT = crypto.randomUUID();
async function fingerprint(ip: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALT + ip));
  return Array.from(new Uint8Array(bytes).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();
function limited(key: string): boolean {
  const now = Date.now();
  // forget anyone whose window has passed, so nothing lingers
  for (const [k, ts] of hits) if (now - ts[ts.length - 1] >= WINDOW_MS) hits.delete(k);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }

  // the honeypot: people never see this field, so anything in it is a bot. Say
  // it went through, so it doesn't try again.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  // single-line fields: no line breaks, so nothing can be smuggled into the headers
  const name = clean(body.name, LIMITS.name).replace(/\s+/g, " ");
  const email = clean(body.email, LIMITS.email).replace(/\s+/g, "");
  const message = clean(body.message, LIMITS.message);
  const topic = TOPICS.find((t) => t === body.topic); // optional: the form no longer asks

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Please add your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Please add an email I can reply to.";
  if (message.length < 10) errors.message = "A few more words, please.";
  if (Object.keys(errors).length) return Response.json({ error: "invalid", fields: errors }, { status: 422 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(await fingerprint(ip))) return Response.json({ error: "rate-limited" }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "not-configured" }, { status: 503 });

  // plain text only: nothing the sender typed is ever read as HTML
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || DEFAULT_FROM,
      to: [process.env.CONTACT_TO || DEFAULT_TO],
      reply_to: email,
      subject: `${topic ? `${topic}: a` : "A"} message from ${name}`,
      text: `${message}\n\n-\n${name} <${email}>${topic ? `\nAbout: ${topic}` : ""}\nSent from the contact form on your portfolio.`,
    }),
  }).catch(() => null);

  if (!res?.ok) return Response.json({ error: "send-failed" }, { status: 502 });
  return Response.json({ ok: true });
}
