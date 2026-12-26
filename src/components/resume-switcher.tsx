"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { addResume, makeMain, openResume, removeResume, renameResume, resumeTitle, useResumes, type Resume } from "@/lib/resume-draft";
import { useStudentName } from "@/lib/student";

const Doc = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] shrink-0 text-brand" fill="currentColor"><path fillRule="evenodd" d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 5v1.8h8V7zm0 4.1v1.8h8v-1.8zm0 4.1V17h5v-1.8z" /></svg>
);
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Tool({ label, pressed, disabled, onClick, children }: { label: string; pressed?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} disabled={disabled} onClick={onClick} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-[#5b6271] hover:bg-white hover:text-[#16191d] pointer-coarse:size-11">
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" {...line}>{children}</svg>
    </button>
  );
}

// The menu beside "Resume Builder": switch, add, rename, delete and pick the default resume
export function ResumeSwitcher() {
  const student = useStudentName();
  const { list, current, main } = useResumes();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<"add" | string | null>(null); // "add", or the id being renamed
  const [text, setText] = useState("");
  const [copyAll, setCopyAll] = useState(true);
  const [removed, setRemoved] = useState<{ title: string; undo: () => void } | null>(null);
  const titleOf = (r: Resume) => resumeTitle(r, student);

  const typed = text.trim().replace(/\s+/g, " ");
  const taken = list.some((r) => r.id !== form && titleOf(r).toLowerCase() === typed.toLowerCase());

  const start = (what: string, value: string) => { setForm(what); setText(value); setRemoved(null); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!typed || taken) return;
    if (form === "add") {
      addResume(typed, copyAll);
      menu.current?.hidePopover();
    } else renameResume(form!, typed);
    setForm(null);
  };
  const place = () => {
    const box = trigger.current!.getBoundingClientRect();
    const width = Math.min(420, innerWidth - 24);
    menu.current!.style.cssText = `width:${width}px;left:${Math.max(12, Math.min(box.left, innerWidth - width - 12))}px;top:${box.bottom + scrollY + 6}px`;
  };
  const remove = (r: Resume) => {
    const undo = removeResume(r.id);
    if (undo) setRemoved({ title: titleOf(r), undo });
  };

  const nameForm = (label: string, button: string) => (
    <form onSubmit={submit} className="w-full">
      <label htmlFor="resume-name" className="mb-1 block text-xs leading-4 font-semibold text-[#5b6271]">{label}</label>
      <div className="flex gap-2">
        <input
          id="resume-name" autoFocus autoComplete="off" maxLength={50} placeholder="Frontend" value={text} onChange={(e) => setText(e.target.value)} aria-describedby="resume-name-note"
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setForm(null); } }} className="p-field min-w-0 flex-1"
        />
        <button type="submit" disabled={!typed || taken} className="p-btn p-btn-main disabled:cursor-not-allowed disabled:opacity-50">{button}</button>
        <button type="button" onClick={() => setForm(null)} className="p-btn">Cancel</button>
      </div>
      <p id="resume-name-note" role="status" className={taken ? "mt-1 text-xs text-[#b3261e]" : ""}>{taken && "You already have a resume with this name."}</p>
      {form === "add" && (
        <label className="mt-2 flex min-h-8 cursor-pointer items-start gap-2 pointer-coarse:min-h-11">
          <input type="checkbox" checked={copyAll} onChange={(e) => setCopyAll(e.target.checked)} className="mt-1 size-4 shrink-0 accent-brand" />
          <span className="wrap-anywhere">Copy everything from {titleOf(current)}<span className="block text-xs leading-[18px] text-[#5b6271]">Untick to start with only your contact details and links.</span></span>
        </label>
      )}
    </form>
  );

  return (
    <>
      <button ref={trigger} type="button" popoverTarget="resume-menu" aria-label={`Resume: ${titleOf(current)}. Switch or add`} className="p-btn max-w-full min-w-0 max-sm:order-last max-sm:w-full">
        <Doc /><span className="min-w-0 flex-1 truncate text-left sm:max-w-[26ch]">{titleOf(current)}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0 text-[#5b6271]" {...line}><path d="m6 9 6 6 6-6" /></svg>
      </button>

      <div
        ref={menu} id="resume-menu" popover="auto" onBeforeToggle={(e) => { if (e.newState === "open") place(); else { setForm(null); setRemoved(null); } }}
        className="absolute inset-auto m-0 rounded-xl border border-[#e1e5ea] bg-white p-0 text-[#16191d] shadow-[0_16px_40px_#16191d2e]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#e1e5ea] p-4">
          {form === "add" ? nameForm("Name this resume", "Add") : (
            <>
              <div>
                <p className="leading-[22px] font-[550]">Add Resume</p>
                <p className="text-xs leading-[18px] text-[#5b6271]">Make one for each kind of role</p>
              </div>
              <button type="button" onClick={() => { setCopyAll(true); start("add", ""); }} className="p-btn">
                <svg aria-hidden viewBox="0 0 24 24" className="size-4" {...line} strokeWidth="2.2"><path d="M12 5v14M5 12h14" /></svg>Add
              </button>
            </>
          )}
        </div>
        <ul aria-label="Your resumes" className="grid max-h-[min(50vh,360px)] gap-1 overflow-y-auto p-2">
          {list.map((r) => {
            const title = titleOf(r);
            const isMain = r.id === main;
            return (
              <li key={r.id} className={`flex items-center rounded-lg pr-1 ${r.id === current.id ? "bg-[#e5f1ff]" : "hover:bg-[#f6f7f9]"}`}>
                {form === r.id ? <div className="w-full p-2">{nameForm("Rename resume", "Save")}</div> : (
                  <>
                    <button type="button" aria-current={r.id === current.id || undefined} onClick={() => { openResume(r.id); menu.current?.hidePopover(); }} className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left">
                      <Doc /><span className="min-w-0 truncate" title={title}>{title}</span>
                      {r.locked && <svg role="img" aria-label="Locked" viewBox="0 0 24 24" className="size-4 shrink-0 text-[#5b6271]" {...line}><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>}
                      {isMain && <span className="shrink-0 text-xs font-[550] text-brand-deep">Default</span>}
                    </button>
                    <Tool label={isMain ? `${title} is your default` : `Make ${title} your default`} pressed={isMain} onClick={() => makeMain(r.id)}>
                      <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" {...(isMain && { fill: "#ffb224", stroke: "#e09000" })} />
                    </Tool>
                    <Tool label={`Rename ${title}`} onClick={() => start(r.id, title)}><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" /></Tool>
                    {list.length > 1 && <Tool label={`Delete ${title}`} onClick={() => remove(r)}><path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5 7.5 20h9l1-13.5" /></Tool>}
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <div role="status">
          {removed && (
            <p className="flex items-center justify-between gap-3 border-t border-[#e1e5ea] px-4 py-2">
              <span className="min-w-0 truncate">{removed.title} deleted</span>
              <button type="button" onClick={() => { removed.undo(); setRemoved(null); }} className="min-h-9 shrink-0 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Undo</button>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
