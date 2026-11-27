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
  title: "Ink Papercraft | Fullstack Portfolio",
  description: "Một chuyến bay bằng giấy qua những câu chuyện, dự án và hành trình làm sản phẩm.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="vi" className={introFont.variable}><body>{children}</body></html>;
}
