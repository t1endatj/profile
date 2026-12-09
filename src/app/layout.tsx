import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond } from "next/font/google";
import { SKY_MODE_STORAGE_KEY } from "@/lib/skyMode";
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
  // Restore the sky before the first paint. The saved value is only available in the browser.
  const restoreSky = `try{if(localStorage.getItem(${JSON.stringify(SKY_MODE_STORAGE_KEY)})==="night")document.documentElement.dataset.theme="night"}catch{}`;
  return <html lang="vi" className={introFont.variable} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: restoreSky }} /></head>
    <body>{children}</body>
  </html>;
}
