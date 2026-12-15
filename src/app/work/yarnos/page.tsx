import type { Metadata } from "next";
import styles from "@/components/case/CaseStudy.module.css";
import { CaseEnd, CaseTop, Chapter, Plate } from "@/components/case/CaseStudy";
import InkScene from "@/components/case/InkScene";

const TITLE = "YarnOS case study — Rajindu Amithirigala";
const DESCRIPTION =
  "How a team of five at Opti5 Labs is building YarnOS, a camera-based quality-control system for apparel factories that closes the gap between finding a defect and confirming its fix.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/work/yarnos" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/work/yarnos",
    images: [{ url: "/work/yarnos/booth.webp", width: 1280, height: 720, alt: "The YarnOS stand at an IIT exhibition" }],
  },
};

const META = [
  { k: "My role", v: "Project manager" },
  { k: "Team", v: "Five, at Opti5 Labs" },
  { k: "When", v: "2025 – now" },
  { k: "Status", v: "In build and testing" },
];

/** what the factories asked of it, before it was built */
const RULES = [
  { t: "It warns, people decide", d: "To begin with it only raises alerts. Nothing on the line changes by itself." },
  { t: "Offline, on site", d: "It runs without the internet, and factory data never leaves the factory." },
  { t: "Fabric, never people", d: "The cameras watch the cloth. Nobody on the floor is tracked." },
  { t: "Three languages", d: "Alerts are spoken in English, Sinhala and Tamil, for whoever is nearest." },
];

/** the five stations of the loop, clockwise from the top */
const LOOP = [
  { t: "Spot", d: "Camera and encoder read the cloth; every frame is pinned to its metre on the roll." },
  { t: "Diagnose", d: "The model names the defect and its most likely cause." },
  { t: "Call out", d: "A spoken alert goes to the person who can fix it." },
  { t: "Recheck", d: "The camera looks again to see that the fix held." },
  { t: "Remember", d: "The cause is kept, so the next one is caught sooner." },
];

/** the ring the stations sit on (a share of the diagram), and which way each one's words go */
const RING_R = 25;
const STATION_SIDE = ["above", "right", "below", "below", "left"] as const;
/** the ensō: clockwise from just after the top, stopping short of where it started */
const ENSO = (() => {
  const pt = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    return `${(50 + RING_R * Math.cos(r)).toFixed(2)} ${(50 + RING_R * Math.sin(r)).toFixed(2)}`;
  };
  return `M ${pt(-84)} A ${RING_R} ${RING_R} 0 1 1 ${pt(-110)}`;
})();

const SCOPE = [
  { t: "Fabric inspection", d: "Finding faults in moving cloth." },
  { t: "Garment measurement", d: "Checking pieces against their specs." },
  { t: "Cause capture", d: "Recording why each fault happened." },
];

const FIGURES = [
  { n: "≤ 1", u: "false alert per 100 m", d: "The bar to clear on real factory footage before any pilot." },
  { n: "Apr 2027", u: "first pilot", d: "Targeted, on a single machine." },
  { n: "3", u: "languages", d: "English, Sinhala and Tamil alerts." },
  { n: "5", u: "people", d: "One team at Opti5 Labs." },
];

/** YarnOS, written up: what it is, why, how it was run and where it stands */
export default function YarnOSCaseStudy() {
  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <CaseTop />

        {/* ---------- opening ---------- */}
        <header className={styles.hero}>
          <p className={styles.kind}>Computer vision · Apparel manufacturing</p>
          <h1 className={styles.title}>YarnOS</h1>
          <div className={styles.heroGrid}>
            <p className={styles.lede}>
              A quality-control system for apparel factories that watches fabric through a camera as it is made. It
              doesn&apos;t stop at spotting a fault: it works out the likely cause, tells the person who can fix it, and
              then looks again to make sure the fix held. Quality control comes first. The wider operating system for
              the factory grows out of it.
            </p>
            <dl className={styles.ledger}>
              {META.map((m) => (
                <div key={m.k}>
                  <dt>{m.k}</dt>
                  <dd>{m.v}</dd>
                </div>
              ))}
              <div>
                <dt>Live</dt>
                <dd>
                  <a href="https://yarn-os.com" target="_blank" rel="noopener noreferrer">
                    yarn-os.com <span aria-hidden>↗</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <Plate
          wide
          n="I"
          src="/work/yarnos/booth.webp"
          alt="The YarnOS exhibition stand: a screen showing the dashboard, a tall kiosk display of a garment being inspected, and a roll-up banner with a QR code"
          caption="YarnOS on show at the IIT exhibition stand."
        />

        {/* ---------- the story ---------- */}
        <Chapter n="01" title="Finding a fault is the easy part">
          <p>
            Factories are already good at noticing that something is wrong. The trouble is everything that comes after:
            someone has to work out why, fix it, and then check that the fix actually worked. That last step is where
            things slip. By the time anyone looks again, the fabric has kept moving, and one fault has turned into
            metres of waste.
          </p>
          <p className={styles.pull}>
            So the question wasn&apos;t how to catch more defects. It was how to close the gap between a defect and a
            fix you can trust.
          </p>
        </Chapter>

        <Chapter n="02" title="Rules the floor set for us">
          <p>Before anything was built, the factories told us what they would and wouldn&apos;t accept on their floor.</p>
          <ul className={styles.rules}>
            {RULES.map((r) => (
              <li key={r.t} className={styles.reveal}>
                <strong>{r.t}</strong>
                <span>{r.d}</span>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter n="03" title="Listening before building">
          <p>
            We went to the floor before writing much code. Visits with the engineering team at MAS Holdings&apos;
            Unichela, and conversations with leadership at Velona Group and Threadworks, decided what the first version
            would and wouldn&apos;t do. My part was to bring back what we heard and turn it into a backlog the team could
            build from.
          </p>
          <Plate
            n="II"
            src="/work/yarnos/unichela.webp"
            alt="Five members of the YarnOS team in front of the Unichela, MAS Intimates sign"
            caption="On a discovery visit to MAS Holdings, at Unichela."
          />
          <p>It also kept the first build small. Three jobs, done properly:</p>
          <ol className={styles.scope}>
            {SCOPE.map((s, i) => (
              <li key={s.t} className={styles.reveal}>
                <span className={styles.scopeNo}>{String(i + 1).padStart(2, "0")}</span>
                <strong>{s.t}</strong>
                <span>{s.d}</span>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter n="04" title="One loop, every defect">
          <p>
            Each frame the camera takes is tagged with where it sits on the roll, so a fault can always be traced back
            to its exact metre. From there, every defect goes round the same loop until it&apos;s fixed for good.
          </p>
          <div className={styles.loop}>
            <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden>
              <defs>
                {/* roughens the edge, as ink does on paper */}
                <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="4" />
                  <feDisplacementMap in="SourceGraphic" scale="0.35" />
                </filter>
              </defs>
              {/* an ensō: one brushed circle, left open just before it begins */}
              <path className={styles.ensoBleed} d={ENSO} />
              <path className={styles.enso} d={ENSO} pathLength={1} />
            </svg>
            <p className={styles.loopCore} aria-hidden>
              defect
              <span>↓</span>
              confirmed fix
            </p>
            <ol className={styles.stations}>
              {LOOP.map((s, i) => {
                const a = ((-90 + i * 72) * Math.PI) / 180;
                return (
                  <li
                    key={s.t}
                    className={styles[STATION_SIDE[i]]}
                    style={
                      {
                        "--x": `${(50 + RING_R * Math.cos(a)).toFixed(2)}%`,
                        "--y": `${(50 + RING_R * Math.sin(a)).toFixed(2)}%`,
                      } as React.CSSProperties
                    }
                  >
                    <span className={styles.dot} aria-hidden />
                    <span className={styles.label}>
                      <strong>
                        <span className={styles.stNo}>{i + 1}</span>
                        {s.t}
                      </strong>
                      <span className={styles.stDesc}>{s.d}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </Chapter>

        <Chapter n="05" title="How I run it">
          <p>
            I&apos;m the team&apos;s project manager. I run our Agile sprints and the planning around them, keep the
            backlog in order, and keep five people pointed at the same goal. I&apos;m also the link between the team and
            the factory engineers, so that what we build matches what the floor actually needs, not what looks good in a
            demo. YarnOS is also our Agile team project at IIT and the University of Westminster.
          </p>
          <Plate
            n="III"
            src="/work/yarnos/velona.webp"
            alt="The YarnOS team with Velona Group's leadership in a meeting room"
            caption="Meeting Velona Group's chairman."
          />
        </Chapter>

        <Chapter n="06" title="Where it stands">
          <p>
            YarnOS is still being built and tested; it isn&apos;t running in a factory yet. The first prototype is being
            tested on public fabric datasets, and before any pilot it has to meet a strict target on real factory footage.
          </p>
          <dl className={styles.figures}>
            {FIGURES.map((f) => (
              <div key={f.u} className={styles.reveal}>
                <dt>
                  <span className={styles.figN}>{f.n}</span>
                  <span className={styles.figU}>{f.u}</span>
                </dt>
                <dd>{f.d}</dd>
              </div>
            ))}
          </dl>
        </Chapter>

        {/* ---------- the way on ---------- */}
        <CaseEnd
          art={
            <InkScene
              src="/work/yarnos/dancer.webp"
              seal={{ src: "/work/yarnos/dancer-seal.webp", left: 15.85, top: 60.69, width: 4.91 }}
              className={styles.endFigure}
              label="An ink painting of a dancer in flowing sleeves"
            />
          }
          line="Want to see it, or build something like it?"
          ways={[
            { label: "Visit yarn-os.com", href: "https://yarn-os.com", out: true },
            { label: "Get in touch", href: "/#contact" },
            { label: "All projects", href: "/#projects" },
          ]}
        />
        <p className={styles.credit}>Ink dancer by 小菠菜.</p>
      </div>
    </main>
  );
}
