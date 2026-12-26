import type { Metadata } from "next";
import { PageBar } from "@/components/portal-frame";
import { SupportForm } from "@/components/support-form";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Share a concern | ${site.name}` };

export default function ConcernPage() {
  const notes = [
    ["You choose what to share", "Your name is optional, and so is the company’s."],
    ["It isn’t posted anywhere", "Your concern goes to the placement team by email. It never shows in the community."],
    ["Keep any proof", "Save messages, emails and offer letters. You can mention them here and send them later."],
  ];
  return (
    <>
      <PageBar title="Share a Concern" />
      <div className="grid grid-cols-1 items-start gap-x-7 gap-y-5 p-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <h2 className="text-[26px] leading-8 font-[650] tracking-[-0.01em] text-balance xl:text-[30px] xl:leading-9">Something not right? Tell us.</h2>
          <p className="mt-1.5 max-w-[65ch] text-[15px] leading-6 text-[#434a57]">Use this for anything about placements, a company or an internship that felt wrong, unsafe or unfair.</p>
          <p className="mt-3 mb-5 text-[15px] leading-6"><strong className="font-[650]">In danger right now?</strong> Don’t wait for a reply here. Call <a href="tel:112" className="font-[650] text-[#b3261e] underline underline-offset-4">112</a>, India’s emergency number.</p>
          <SupportForm kind="concern" />
        </div>
        <aside aria-label="Before you send" >
          <dl className="grid gap-5 rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_#e1e5ea]">
            {notes.map(([title, text]) => <div key={title}><dt className="text-[15px] leading-6 font-[650]">{title}</dt><dd className="text-[#5b6271]">{text}</dd></div>)}
          </dl>
        </aside>
      </div>
    </>
  );
}
