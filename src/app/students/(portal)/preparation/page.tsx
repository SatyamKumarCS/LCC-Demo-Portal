import type { Metadata } from "next";
import { PageBar } from "@/components/portal/portal-frame";
import { Preparation } from "@/components/portal/preparation";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Preparation | ${site.name}` };

export default function PreparationPage() {
  return (
    <>
      <PageBar title="Preparation" />
      <div className="p-5">
        <p data-row className="mb-5 text-slate">Practise each skill for free, then tick it off.</p>
        <Preparation />
      </div>
    </>
  );
}
