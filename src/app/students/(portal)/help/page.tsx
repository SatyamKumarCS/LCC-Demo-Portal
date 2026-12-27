import type { Metadata } from "next";
import { HelpAnswers } from "@/components/portal/help-answers";
import { PageBar } from "@/components/portal/portal-frame";
import { SupportForm } from "@/components/portal/support-form";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Help and support | ${site.name}` };

export default function HelpPage() {
  return (
    <>
      <PageBar title="Help & Support" />
      <div className="mx-auto w-full max-w-[1100px] p-5">
        <HelpAnswers />
        <section aria-labelledby="ask" className="mt-10">
          <h2 id="ask" className="mb-4 text-[22px] leading-7 font-[650] tracking-[-0.01em]">Didn’t find it? Ask the placement team</h2>
          <SupportForm kind="help" />
        </section>
      </div>
    </>
  );
}
