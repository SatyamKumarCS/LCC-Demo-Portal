import type { Metadata } from "next";
import { PageBar } from "@/components/portal-frame";
import { Preparation } from "@/components/preparation";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Preparation | ${site.name}` };

export default function PreparationPage() {
  return (
    <>
      <PageBar title="Preparation" />
      <div className="p-5">
        <p data-row className="mb-5 text-[#5b6271]">Practise each skill for free, then tick it off.</p>
        <Preparation />
      </div>
    </>
  );
}
