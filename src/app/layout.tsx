import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { INTRO_SCRIPT } from "@/components/ink/intro";

// All fonts are self-hosted (OFL, latin subsets from Fontsource), so builds and the
// dev server never depend on reaching Google Fonts.
// Manrope (variable, 200-800) for body text
const body = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-body",
  display: "swap",
});
// Allura, a thin script for the surname signed across the hero name
const accent = localFont({
  src: "./fonts/allura-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-accent",
  display: "swap",
});
// Sporting Grotesque (free, OFL), the display face d-a-d.gr uses: self-hosted and
// preloaded, with a size-matched fallback so nothing shifts when it swaps in
const display = localFont({
  src: "./fonts/sporting-grotesque-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const DESCRIPTION =
  "Rajindu Amithirigala: Software Engineering student at the University of Westminster (IIT) in Colombo, building across the web, machine learning and security.";

export const metadata: Metadata = {
  title: "Rajindu Amithirigala — Software Engineering Student",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    title: "Rajindu Amithirigala",
    description: DESCRIPTION,
    siteName: "Rajindu Amithirigala",
  },
  twitter: { card: "summary_large_image", title: "Rajindu Amithirigala", description: DESCRIPTION },
};

/** structured data so search engines know whose site this is */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rajindu Amithirigala",
  jobTitle: "Software Engineering Student",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Informatics Institute of Technology (University of Westminster)",
  },
  address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
  sameAs: ["https://github.com/Rajindu-Amithirigala", "https://www.linkedin.com/in/rajindu-amithirigala"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the intro script may add data-preload to <html> before React hydrates
    <html lang="en" className={`${body.variable} ${display.variable} ${accent.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
        {children}
      </body>
    </html>
  );
}
