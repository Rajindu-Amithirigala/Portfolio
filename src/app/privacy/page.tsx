import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Privacy Notice — Rajindu Amithirigala",
  description:
    "How personal information is handled when you visit this website, submit the contact form, or schedule a call.",
  alternates: { canonical: "/privacy" },
};

const EMAIL = "rajinduamithirigala2007@gmail.com";
const UPDATED = "14 December 2026";

/** the privacy notice, on the site's paper, with a way back */
export default function Privacy() {
  return (
    <main className={styles.page}>
      <article className={styles.text}>
        <Link href="/" className={styles.back}>
          <span aria-hidden>←</span> Back to the site
        </Link>

        <p className={styles.eyebrow}>Privacy</p>
        <h1 className={styles.title}>Privacy Notice</h1>
        <p className={styles.lede}>
          This notice explains how personal information is handled when you visit this website, submit the contact
          form, or schedule a call. In summary, this website does not store personal information: it uses no database,
          no analytics or tracking tools, and no cookies. Messages submitted through the contact form are forwarded
          directly to my inbox and are not retained on the website.
        </p>
        <p className={styles.updated}>Last updated: {UPDATED}</p>

        <section>
          <h2>1. Data controller</h2>
          <p>
            This website is the personal portfolio of Rajindu Amithirigala, based in Colombo, Sri Lanka, who is
            responsible for the processing of personal information described in this notice. Any questions about this
            notice may be directed to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </section>

        <section>
          <h2>2. Visiting the website</h2>
          <p>No personal information is collected when you browse this website. Specifically:</p>
          <ul>
            <li>No analytics, advertising or tracking technologies are used, and no cookies are set.</li>
            <li>
              All fonts, images and audio are served from this website directly; no requests are made to third parties
              while browsing.
            </li>
            <li>
              Your browser stores a single, non-identifying value in session storage, recording that the introductory
              animation has been shown so that it is not repeated on reload. This value contains no personal
              information and is deleted automatically when the browser tab is closed.
            </li>
          </ul>
          <p>
            As with any website, the hosting provider may retain standard technical logs (such as IP addresses and the
            pages requested) for a limited period, for the purposes of operating and securing the service. These logs
            are not used to identify or track individual visitors.
          </p>
        </section>

        <section>
          <h2>3. Contact form</h2>
          <p>
            The contact form collects your name, email address, the subject of your enquiry, and your message. This
            information is processed as follows:
          </p>
          <ul>
            <li>
              <strong>Purpose.</strong> Your information is used solely to read and respond to your enquiry. It is not
              used for marketing, added to any mailing list, or shared with third parties beyond the service provider
              named below.
            </li>
            <li>
              <strong>Processing.</strong> On submission, your message is validated and forwarded by email to my inbox
              via{" "}
              <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
                Resend
              </a>
              , an email delivery provider. It is not stored on this website.
            </li>
            <li>
              <strong>Abuse prevention.</strong> To prevent automated abuse, the website temporarily retains a salted,
              one-way hash derived from your connection. Your IP address itself is never stored. The hash is held in
              memory only and is discarded after 15 minutes.
            </li>
            <li>
              <strong>Retention.</strong> Correspondence is kept in my email inbox only for as long as necessary to
              respond to and follow up on your enquiry. Resend retains limited delivery records in accordance with its
              own privacy policy.
            </li>
          </ul>
          <p>
            Alternatively, you may contact me directly by email at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </section>

        <section>
          <h2>4. Scheduling a call</h2>
          <p>
            Call scheduling is provided by{" "}
            <a href="https://cal.com/privacy" target="_blank" rel="noopener noreferrer">
              Cal.com
            </a>
            . The scheduling service is loaded only when you interact with the &ldquo;Book a call&rdquo; button;
            visitors who do not use it have no contact with Cal.com. Information entered when booking, such as your
            name, email address and chosen time, is collected by Cal.com under its privacy policy and shared with me
            for the purpose of arranging the call.
          </p>
        </section>

        <section>
          <h2>5. Your rights</h2>
          <p>
            You may request access to, correction of, or deletion of any personal information I hold about you (in
            practice, our email correspondence) at any time by writing to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            Requests will be handled promptly. Booking-related requests may also be directed to Cal.com.
          </p>
        </section>

        <section>
          <h2>6. Changes to this notice</h2>
          <p>
            This notice may be updated to reflect changes in how personal information is handled. Any changes will be
            published on this page, and the &ldquo;Last updated&rdquo; date above will be revised accordingly.
          </p>
        </section>
      </article>
    </main>
  );
}
