import { SectionTitle } from "@/components/ui/section-title";
import { Tile } from "@/components/ui/tile";
import { EnquiryForm } from "./enquiry-form";

export function Enquiry() {
  return (
    <section id="enquiry" className="band wrap grid items-start gap-x-[5vw] gap-y-10 lg:grid-cols-[1fr_1.25fr]">
      <div className="lg:sticky lg:top-28">
        <SectionTitle label="registering is free">Tell us who<br />you need</SectionTitle>
        <p className="lead mt-6 max-w-[34ch] text-slate">Pick how you want to hire and leave your details. The council replies by email.</p>
        <div aria-hidden className="mt-12 grid w-[min(100%,330px)] grid-cols-3 max-lg:hidden">
          <Tile shape="arch" fill="brick" /><Tile fill="sky" /><Tile shape="slot" />
          <Tile shape="quarter" fill="amber" turn={3} /><Tile shape="circle" fill="brand" /><Tile shape="triangle" fill="ink" />
        </div>
      </div>
      <EnquiryForm />
    </section>
  );
}
