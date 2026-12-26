import type { Metadata } from "next";
import { JobBoard } from "@/components/job-board";
import { PageBar } from "@/components/portal-frame";
import { jobs, sampleJobs } from "@/content/jobs";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Job board | ${site.name}` };

export default function JobsPage() {
  const sample = !jobs.length && site.studentPreview;
  return (
    <>
      <PageBar title="Job board" />
      <JobBoard jobs={sample ? sampleJobs : jobs} sample={sample} />
    </>
  );
}
