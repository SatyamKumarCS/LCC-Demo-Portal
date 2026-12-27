import type { Metadata } from "next";
import { Overview } from "@/components/portal/overview";
import { PageBar } from "@/components/portal/portal-frame";
import { jobs, sampleJobs } from "@/content/jobs";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Overview | ${site.name}` };

export default function OverviewPage() {
  const sample = !jobs.length && site.studentPreview;
  return (
    <>
      <PageBar title="Overview" />
      <Overview jobs={sample ? sampleJobs : jobs} sample={sample} />
    </>
  );
}
