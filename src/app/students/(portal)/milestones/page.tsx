import type { Metadata } from "next";
import { Suspense } from "react";
import { Milestones } from "@/components/portal/milestones";
import { PageBar } from "@/components/portal/portal-frame";
import { site } from "@/content/site";
import Loading from "../loading";

export const metadata: Metadata = { title: `Milestones | ${site.name}` };

export default function MilestonesPage() {
  return (
    <>
      <PageBar title="Milestones" />
      <Suspense fallback={<Loading />}><Milestones /></Suspense>
    </>
  );
}
