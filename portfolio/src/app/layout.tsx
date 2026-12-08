import type { Metadata } from "next";
import { Manrope } from "next/font/google";
// Sporting Grotesque (free, OFL) — the display face d-a-d.gr uses
import "@fontsource/sporting-grotesque/400.css";
import "./globals.css";

const body = Manrope({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Rajindu Amithirigala — Portfolio",
  description: "Software engineer based in Colombo, Sri Lanka.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={body.variable}>
      <body>{children}</body>
    </html>
  );
}
