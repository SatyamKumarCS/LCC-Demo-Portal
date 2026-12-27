import type { Metadata } from "next";
import { Suspense } from "react";
import { JobBoard } from "@/components/portal/job-board";
import { PageBar } from "@/components/portal/portal-frame";
import { jobs, sampleJobs } from "@/content/jobs";
import { site } from "@/content/site";
import Loading from "../loading";

export const metadata: Metadata = { title: `Job board | ${site.name}` };

export default function JobsPage() {
  const sample = !jobs.length && site.studentPreview;
  return (
    <>
      <PageBar title="Job board" />
      <Suspense fallback={<Loading />}><JobBoard jobs={sample ? sampleJobs : jobs} sample={sample} /></Suspense>
    </>
  );
}
