"use client";

import { useRef } from "react";
import { ScoreRing, useReport, verdict } from "@/components/ats-panel";
import { PageBar } from "@/components/portal-frame";
import { ResumeBuilder, savePdf } from "@/components/resume-builder";
import { ResumeSwitcher } from "@/components/resume-switcher";
import { fullName, lockResume, personal, resumeSide, resumeTitle, unlockResume, useResumes } from "@/lib/resume-draft";
import { useStudentName } from "@/lib/student";

const icon = { viewBox: "0 0 24 24", className: "size-5", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function ResumePage() {
  const name = useStudentName();
  const { current } = useResumes();
  const report = useReport();
  const dialog = useRef<HTMLDialogElement>(null);
  const side = resumeSide.use();
  const setSide = resumeSide.write;
  const { locked } = current;
  const title = resumeTitle(current, name);
  const person = fullName(personal(current.draft, name));
  // "Frontend" downloads as Asha_Rao_Frontend
  const file = !current.name || title.toLowerCase().startsWith(person.toLowerCase()) ? title : `${person} ${title}`;
  // The changes worth the most points
  const fixes = report.groups.flatMap((g) => g.checks).filter((c) => c.got < c.of).sort((a, b) => b.of - b.got - (a.of - a.got)).slice(0, 3);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <PageBar title="Resume Builder"><ResumeSwitcher /></PageBar>
      <div className="flex min-h-[65px] shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#d5e3f5] bg-brand-mist px-4 py-2 text-[#005ed1]">
        <p role="status" className="text-base leading-[26px]">
          <strong className="font-[550]">{locked ? "Locked" : "Draft"}</strong>
          <span className="text-sm">{locked ? ` · ${new Date(locked.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · ATS score ${locked.score}` : " · Saved in this browser as you type"}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => savePdf(file)} className="p-btn text-[#16191d]">
            <svg aria-hidden {...icon}><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4 15v4.5h16V15" /></svg>Download PDF
          </button>
          {locked ? (
            <button type="button" onClick={() => unlockResume(current.id)} className="p-btn text-[#16191d]">
              <svg aria-hidden {...icon}><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2" /></svg>Unlock to edit
            </button>
          ) : (
            <button type="button" onClick={() => dialog.current?.showModal()} className="p-btn p-btn-main">
              <svg aria-hidden {...icon}><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>Save and lock
            </button>
          )}
        </div>
      </div>
      <ResumeBuilder side={side} setSide={setSide} score={report.score} />

      <dialog ref={dialog} aria-labelledby="lock-title" className="m-auto w-[min(92vw,480px)] rounded-xl p-6 text-[#16191d] backdrop:bg-navy/60">
        <div className="flex items-center gap-4">
          <ScoreRing score={report.score} className="size-20" />
          <div className="min-w-0">
            <h2 id="lock-title" className="text-xl leading-7 font-[550] wrap-anywhere">Lock {title}?</h2>
            <p className="text-[#5b6271]">ATS score: {verdict(report.score)}</p>
          </div>
        </div>
        {fixes.length > 0 && (
          <>
            <p className="mt-4 font-[550]">You could still raise it</p>
            <ul className="mt-1 grid list-disc gap-1 pl-5 text-[#434a57]">{fixes.map((c) => <li key={c.text}>{c.fix}</li>)}</ul>
          </>
        )}
        <p className="mt-4 text-[#5b6271]">Locking stops accidental changes. You can unlock it whenever you want.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => { lockResume(current.id, report.score); dialog.current?.close(); }} className="p-btn p-btn-main">Lock resume</button>
          {fixes.length > 0 && <button type="button" onClick={() => { dialog.current?.close(); setSide("ats"); }} className="p-btn">Improve it first</button>}
          <button type="button" onClick={() => dialog.current?.close()} className="p-btn border-0">Cancel</button>
        </div>
      </dialog>
    </div>
  );
}
