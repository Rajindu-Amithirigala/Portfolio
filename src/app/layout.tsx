import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { INTRO_SCRIPT } from "@/components/ink/intro";
import PageVeil from "@/components/ink/PageVeil";
import { SITE_URL } from "@/lib/site";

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
// the small uppercase labels: dates, kinds, eyebrows, links
const label = localFont({
  src: [
    { path: "./fonts/dm-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/dm-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-label",
  display: "swap",
});
const display = localFont({
  src: "./fonts/sporting-grotesque-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const DESCRIPTION =
  "Software Engineering undergraduate at the University of Westminster (IIT) in Colombo, building across the web, machine learning and security.";
const TITLE = "Rajindu Amithirigala — Software Engineer";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Rajindu Amithirigala",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the intro script may add data-preload to <html> before React hydrates
    <html lang="en" className={`${body.variable} ${display.variable} ${accent.variable} ${label.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        {children}
        {/* the mist that covers jumps: across the home page, and from page to page */}
        <PageVeil />
      </body>
    </html>
  );
}
