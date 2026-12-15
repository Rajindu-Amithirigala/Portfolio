import type { Metadata } from "next";
import styles from "@/components/case/CaseStudy.module.css";
import { CaseEnd, CaseTop, Cells, Chapter, Figures, Ledger, Steps } from "@/components/case/CaseStudy";
import InkScene from "@/components/case/InkScene";

const GH = "https://github.com/Rajindu-Amithirigala/Flood_Prediction_Model";
const TITLE = "Flood prediction case study — Rajindu Amithirigala";
const DESCRIPTION =
  "An early-warning model in progress for floods on Sri Lanka's Kelani River, built on a dataset made from scratch out of official river-level reports and satellite rainfall.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/work/flood-prediction" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/work/flood-prediction" },
};

/** the shape of the finished system, kept at a high level */
const FLOW = [
  { t: "Rain", d: "Rainfall measured from space across the basin." },
  { t: "Signals", d: "Turned into the patterns that come before a flood." },
  { t: "Model", d: "Weighs them up against the river's history." },
  { t: "Warning", d: "A flood risk for the hours and days ahead." },
];

/** what building the dataset took */
const GROUNDWORK = [
  { t: "Gathering the record", d: "Years of official river-level reports, collected in one place." },
  { t: "Reading it properly", d: "Reports written for people, turned into data a model can learn from." },
  { t: "Marking the floods", d: "Each reading set against official flood levels." },
  { t: "Adding the rain", d: "Satellite rainfall lined up with every reading." },
];

const FIGURES = [
  { n: "7", u: "river gauges", d: "Stations along the Kelani, from the hills to the sea." },
  { n: "2,094", u: "reports read", d: "Official water-level reports, back to 2020." },
  { n: "11,430", u: "readings", d: "Pulled out of those reports and cleaned." },
  { n: "0", u: "claims yet", d: "No model is trained, so no accuracy is claimed." },
];

/** the flood model, written up with the method kept close */
export default function FloodCaseStudy() {
  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <CaseTop />

        <header className={styles.hero}>
          <p className={styles.kind}>Machine learning · Early warning</p>
          <h1 className={`${styles.title} ${styles.titleLong}`}>Flood prediction</h1>
          <div className={styles.heroGrid}>
            <p className={styles.lede}>
              An early-warning model for floods on Sri Lanka&apos;s Kelani River, the river that reaches the sea at
              Colombo. The question behind it is simple: given the rain that has already fallen across the basin, will
              the river flood in the next few hours or days?
            </p>
            <Ledger
              rows={[
                { k: "Type", v: "Personal research project" },
                { k: "When", v: "2026 – now" },
                { k: "Area", v: "Kelani River basin" },
                { k: "Status", v: "Building the dataset" },
                { k: "Code", v: "GitHub", href: GH },
              ]}
            />
          </div>
        </header>

        <Chapter n="01" title="Warning that comes in time">
          <p>
            The Kelani floods again and again, and its lower reaches run through some of the most crowded parts of the
            country. A few hours of warning can be the difference between moving people and belongings in time and
            not.
          </p>
          <p className={styles.pull}>Rain falls in the hills long before the river rises in the city. That delay is the window.</p>
        </Chapter>

        <Chapter n="02" title="There was no dataset, so I made one">
          <p>
            A model is only as good as what it learns from, and nothing ready-made linked rainfall to floods on this
            river. So the first and biggest part of the work has been building that record from public sources.
          </p>
          <Cells items={GROUNDWORK} />
        </Chapter>

        <Chapter n="03" title="How it will work">
          <p>Once the record is complete, the finished system will run in four stages, from rain to warning:</p>
          <Steps steps={FLOW} />
          <p className={styles.note}>
            Some of the method is still being worked out, so I&apos;m keeping the details back until there are results
            that stand behind them.
          </p>
        </Chapter>

        <Chapter n="04" title="Where it stands">
          <p>
            The river-level record is done; the rainfall side is being finished. Training and testing the first models
            comes next, and after that a live pipeline and a risk map anyone can read.
          </p>
          <Figures items={FIGURES} />
        </Chapter>

        <CaseEnd
          art={<InkScene scene="falls" className={styles.endArt} />}
          line="Working on floods, rivers or early warning?"
          ways={[
            { label: "Get in touch", href: "/#contact" },
            { label: "View on GitHub", href: GH, out: true },
            { label: "All projects", href: "/#projects" },
          ]}
        />
      </div>
    </main>
  );
}
