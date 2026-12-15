import type { Metadata } from "next";
import styles from "@/components/case/CaseStudy.module.css";
import { CaseEnd, CaseTop, Cells, Chapter, Figures, Ledger, Plate, Steps } from "@/components/case/CaseStudy";
import InkScene from "@/components/case/InkScene";

const GH = "https://github.com/Rajindu-Amithirigala/Malicious_URL_Detection_Model";
const TITLE = "Malicious URL detection case study — Rajindu Amithirigala";
const DESCRIPTION =
  "A machine-learning model that sorts web addresses into safe, phishing, malware or defacement from the address alone, using thirteen hand-built features and a voting ensemble.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/work/malicious-url-detection" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/work/malicious-url-detection" },
};

/** some of the thirteen clues, in plain words */
const CLUES = [
  { t: "A look-alike name", d: "How close the domain is to a real brand, so paypa1.com reads as PayPal in disguise." },
  { t: "A borrowed brand", d: "A well-known name sitting inside a domain that isn't the official one." },
  { t: "A bare IP address", d: "A raw number where a name should be: rarely a good sign." },
  { t: "The @ trick", d: "Browsers ignore everything before an @, so it can hide where a link really goes." },
  { t: "Risky file endings", d: "Paths that end in .exe, .zip, .rar, .js or .php." },
  { t: "Shape and length", d: "Length, dots, hyphens, subdomains, path depth, query length and how many digits it holds." },
];

const PIPELINE = [
  { t: "Read the URL", d: "Just the text of the address. No page visits, no lookups." },
  { t: "Pull out clues", d: "Thirteen features, built by hand from its structure." },
  { t: "Put them on one scale", d: "Scaled with the same settings learned in training." },
  { t: "Ask three models", d: "Random Forest, XGBoost and Logistic Regression each give odds." },
  { t: "Average the odds", d: "A soft vote: the class with the highest average wins." },
];

const RESULTS = [
  { n: "88.4%", u: "Random Forest", d: "The strongest of the three on its own." },
  { n: "83.5%", u: "XGBoost", d: "Very precise on malware, but cautious with phishing." },
  { n: "72.7%", u: "Logistic Regression", d: "The simple baseline, kept for a different view." },
  { n: "130,235", u: "unseen URLs", d: "The held-back fifth of the data every score is measured on." },
];

/** the URL classifier, written up */
export default function MaliciousUrlCaseStudy() {
  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <CaseTop />

        <header className={styles.hero}>
          <p className={styles.kind}>Machine learning · Security</p>
          <h1 className={`${styles.title} ${styles.titleLong}`}>Malicious URL detection</h1>
          <div className={styles.heroGrid}>
            <p className={styles.lede}>
              A model that reads a web address and decides whether it&apos;s safe, phishing, malware or a defaced site,
              from the address alone. It never opens the page or looks anything up, so it can judge a link before anyone
              clicks it.
            </p>
            <Ledger
              rows={[
                { k: "Type", v: "Personal project" },
                { k: "Year", v: "2026" },
                { k: "Built with", v: "Python, scikit-learn, XGBoost" },
                { k: "Data", v: "651,191 labelled URLs" },
                { k: "Code", v: "GitHub", href: GH },
              ]}
            />
          </div>
        </header>

        <Plate
          wide
          n="I"
          src="/shots/malicious-url.webp"
          alt="XGBoost's classification report and confusion matrix across the four classes: phishing, benign, defacement and malware"
          caption="XGBoost's report card: where its guesses landed for each of the four kinds of URL."
        />

        <Chapter n="01" title="Judging a link by its address">
          <p>
            Most ways of checking a link mean going somewhere: visiting the page, asking a blocklist, querying DNS. That
            is slow, and sometimes it is exactly what an attacker wants. I wanted to see how far you get with only the
            string of characters in front of you.
          </p>
          <p className={styles.pull}>Bad links often give themselves away before they load. The trick is knowing what to read.</p>
        </Chapter>

        <Chapter n="02" title="Thirteen clues in a URL">
          <p>
            The dataset only gives a URL and its label, so every input the model sees had to be built from the address
            itself. I wrote thirteen features. A few of them:
          </p>
          <Cells items={CLUES} />
        </Chapter>

        <Chapter n="03" title="Three models, one vote">
          <p>
            No single model is best at everything, so three different kinds are trained side by side and their
            confidence is averaged. Every URL goes through the same five steps:
          </p>
          <Steps steps={PIPELINE} />
          <p className={styles.note}>
            One rule mattered more than it looks: the scaler fitted on the training data is saved and reused for every
            prediction. Fitting a new one at prediction time would quietly shift every number the models learned from.
          </p>
        </Chapter>

        <Chapter n="04" title="What the numbers said">
          <p>
            The 651,191 URLs were split four to one: the models learned from the larger part and were scored on the
            rest, which they had never seen.
          </p>
          <Figures items={RESULTS} />
          <p className={styles.pull}>Phishing is the hard one.</p>
          <p>
            Malware and defacement leave clear marks in an address. Phishing is built to look ordinary, and it showed:
            Random Forest caught 78% of phishing links, XGBoost about half, and Logistic Regression only 7%. That gap is
            the reason the final model is a vote rather than any one of them.
          </p>
        </Chapter>

        <Chapter n="05" title="Where it falls short">
          <p>
            Reading only the address is the point, and also the limit: a clean-looking link to a bad page will get
            through. The data leans heavily towards safe URLs, about two in every three, which flatters overall accuracy.
            Checking a link&apos;s page content or reputation alongside the address would be the natural next layer.
          </p>
        </Chapter>

        <CaseEnd
          art={<InkScene scene="fort" className={styles.endArt} />}
          line="Curious how it reads a link?"
          ways={[
            { label: "View on GitHub", href: GH, out: true },
            { label: "Get in touch", href: "/#contact" },
            { label: "All projects", href: "/#projects" },
          ]}
        />
        <p className={styles.credit}>
          Trained on the{" "}
          <a href="https://www.kaggle.com/datasets/sid321axn/malicious-urls-dataset" target="_blank" rel="noopener noreferrer">
            Malicious URLs Dataset
          </a>{" "}
          by Siddharth Mandloi, on Kaggle.
        </p>
      </div>
    </main>
  );
}
