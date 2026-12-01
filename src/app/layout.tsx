import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const introFont = Cormorant_Garamond({
  weight: "500",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-intro",
});

export const metadata: Metadata = {
  title: "Dat’s Paper Plane",
  description: "Dat’s web development portfolio, with projects, education, experience and contact information.",
  applicationName: "Dat’s Paper Plane",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="vi" className={introFont.variable}><body>{children}</body></html>;
}
