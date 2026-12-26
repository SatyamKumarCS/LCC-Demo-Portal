import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Expanded width, used only for the Google headline in the results section
const monaWide = Mona_Sans({
  variable: "--font-mona-wide",
  subsets: ["latin"],
  axes: ["wdth"],
  preload: false,
});

const title = "Learner Career Council | Hire from Newton School of Technology";
const description =
  "The placement cell of Newton School of Technology. Hire computer science and AI learners for internships and full-time roles.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_IN" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${mona.variable} ${monaWide.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
