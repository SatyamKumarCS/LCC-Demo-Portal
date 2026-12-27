import type { Metadata } from "next";
import { Kalam, Mona_Sans } from "next/font/google";
import { PageLoader } from "@/components/site/page-loader";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Handwritten labels only
const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin"],
  weight: "400",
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
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${mona.variable} ${kalam.variable} antialiased`}>
      <body>
        <PageLoader />
        {children}
      </body>
    </html>
  );
}
