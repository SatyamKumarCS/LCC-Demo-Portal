import type { Metadata } from "next";
import { ResumePage } from "@/components/resume-page";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Resume | ${site.name}` };

export default function Page() {
  return <ResumePage />;
}
