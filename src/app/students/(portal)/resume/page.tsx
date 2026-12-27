import type { Metadata } from "next";
import { ResumePage } from "@/components/portal/resume-page";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Resume | ${site.name}` };

export default function Page() {
  return <ResumePage />;
}
