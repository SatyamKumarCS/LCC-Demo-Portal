"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { MonthField, TagField } from "@/components/resume-fields";
import { PROFILE_ICONS } from "@/content/profile-icons";
import { isFilled, problems, setEntries, type Entry, type Field, type Section } from "@/lib/resume-draft";

// The text editor only works in the browser
const RichText = dynamic(() => import("@/components/rich-text").then((m) => m.RichText), {
  ssr: false,
  loading: () => <div className="h-[163px] rounded-lg border border-[#c6cedb] bg-white" />,
});

const panel = "rounded-[10px] bg-[#f6f7f9] p-3.5";
const Chevron = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
);
const Star = () => <span aria-hidden className="text-[#c62f22]"> *</span>;

function FieldBox({ field: f, id, entry, onChange, side }: { field: Field; id: string; entry: Entry; onChange: (key: string, value: string) => void; side?: string }) {
  const value = entry[f.key] ?? "";
  const set = (v: string) => onChange(f.key, v);
  const label = "block text-xs leading-4 font-semibold text-[#5b6271]";
  const name = <>{f.label}{f.required && <Star />}</>;

  if (f.kind === "check") {
    return (
      <label className="col-span-2 -mt-1.5 flex min-h-6 cursor-pointer items-center gap-2 justify-self-start pointer-coarse:min-h-11">
        <input type="checkbox" checked={!!value} onChange={(e) => set(e.target.checked ? "yes" : "")} className="size-4 accent-brand" />{f.label}
      </label>
    );
  }
  if (f.kind === "chips") {
    return (
      <fieldset className="col-span-2">
        <legend className={label}>{name}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {f.options!.map((o) => (
            <label key={o} className="relative flex min-h-8 cursor-pointer items-center rounded-full border border-[#c6cedb] bg-white px-3.5 text-xs font-[550] hover:border-brand has-checked:border-brand has-checked:bg-[#e5f1ff] has-checked:text-brand-deep has-focus-visible:outline-3 has-focus-visible:outline-amber pointer-coarse:min-h-11">
              <input type="radio" name={id} checked={value === o} onChange={() => set(o)} className="sr-only" />{o}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const common = { id, placeholder: f.placeholder };
  let control: ReactNode;
  if (f.kind === "rich") control = <RichText {...common} label={f.label} value={value} onChange={set} />;
  else if (f.kind === "tags") control = <TagField {...common} value={value} onChange={set} />;
  else if (f.kind === "month") control = <MonthField id={id} value={value} disabled={f.key === "end" && !!entry.current} onChange={set} />;
  else if (f.kind === "select") {
    const options = value && !f.options!.includes(value) ? [value, ...f.options!] : f.options!;
    control = (
      <div className="relative">
        <select id={id} required={f.required} value={value} onChange={(e) => set(e.target.value)} className="p-field cursor-pointer appearance-none pr-10 invalid:text-[#6b7385]">
          <option value="" disabled>Select</option>
          {options.map((o) => <option key={o} className="text-[#16191d]">{o}</option>)}
        </select>
        <Chevron className="pointer-events-none absolute top-1/2 right-3 size-[18px] -translate-y-1/2 text-[#5b6271]" />
      </div>
    );
  } else control = <input {...common} type={f.type === "url" ? "text" : f.type ?? "text"} inputMode={f.type === "url" ? "url" : undefined} aria-required={f.required} autoComplete={f.complete ?? "off"} value={value} onChange={(e) => set(e.target.value)} className="p-field" />;

  return (
    <div data-side={side} className={`group/half min-w-0 ${f.half ? "" : "col-span-2"}`}>
      {f.kind === "rich" ? <p className={`${label} mb-2`}>{name}</p> : <label id={`${id}-label`} htmlFor={id} className={`${label} mb-2`}>{name}</label>}
      {control}
    </div>
  );
}

function Fields({ section, at, entry, onChange }: { section: Section; at: number; entry: Entry; onChange: (key: string, value: string) => void }) {
  const shown = section.fields.filter((f) => !f.when || f.when(entry));
  const halves = shown.filter((f) => f.half);
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
      {shown.map((f) => <FieldBox key={f.key} field={f} id={`${section.key}-${at}-${f.key}`} entry={entry} onChange={onChange} side={halves.indexOf(f) % 2 === 1 ? "right" : undefined} />)}
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="mb-3.5 flex items-start gap-2 rounded-lg bg-[#edeff3] px-2.5 py-1.5 text-xs leading-[18px] text-[#5b6271]">
    <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
    {children}
  </p>
);

export function ResumeSection({ section, entries, movable }: { section: Section; entries: Entry[]; movable?: boolean }) {
  const [open, setOpen] = useState<number | null>(null); // the card being edited
  const [removed, setRemoved] = useState<{ entry: Entry; at: number } | null>(null);
  const { key, title, card, add, empty } = section;

  const edit = (at: number, field: string, value: string) => {
    const rows = entries.length ? entries : [{}];
    setEntries(key, rows.map((r, i) => (i === at ? { ...r, [field]: value } : r)));
  };
  const addEntry = () => {
    setEntries(key, [...entries, {}]);
    setOpen(entries.length);
  };
  const remove = (at: number) => {
    setRemoved(isFilled(entries[at]) ? { entry: entries[at], at } : null);
    setOpen(null);
    setEntries(key, entries.filter((_, i) => i !== at));
  };
  const undo = () => {
    setOpen(null);
    setEntries(key, entries.toSpliced(removed!.at, 0, removed!.entry));
    setRemoved(null);
  };
  const removeButton = (at: number, name: string) => (
    <button type="button" aria-label={`Remove ${name}`} onClick={() => remove(at)} className="-my-1 min-h-8 cursor-pointer rounded-md px-2 text-xs font-[550] text-[#b3261e] hover:bg-[#fdeeed] pointer-coarse:min-h-11">Remove</button>
  );

  let body: ReactNode;
  if (!add) {
    body = (
      <div className={panel}>
        {key === "basics" && <Note>These print at the top of your resume. They stay in this browser.</Note>}
        <Fields section={section} at={0} entry={entries[0] ?? {}} onChange={(f, v) => edit(0, f, v)} />
      </div>
    );
  } else if (!entries.length) {
    body = (
      <div className="flex flex-col items-center gap-1.5 rounded-[10px] bg-[#f6f7f9] px-4 py-5 text-center">
        <span aria-hidden className="mb-0.5 grid size-9 place-items-center rounded-lg bg-[#e5f1ff] text-brand">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h4" /></svg>
        </span>
        <p className="leading-[22px] font-[550]">Nothing here yet</p>
        <p className="text-xs leading-[18px] text-[#5b6271]">{empty}</p>
      </div>
    );
  } else if (!card) {
    // Skill groups stay open, since they are short
    body = entries.map((entry, i) => (
      <div key={i} role="group" aria-label={entry.group?.trim() || `Group ${i + 1}`} className={panel}>
        <Fields section={section} at={i} entry={entry} onChange={(f, v) => edit(i, f, v)} />
        <div className="mt-2.5 -mb-1 flex justify-end">{removeButton(i, entry.group?.trim() || `group ${i + 1}`)}</div>
      </div>
    ));
  } else {
    body = entries.map((entry, i) => {
      const { title: heading, text } = card(entry);
      const name = heading?.trim() || `${add.replace("Add ", "New ")}`;
      const editing = open === i;
      const problem = problems(section, entry);
      return (
        <div key={i} role="group" aria-label={name} className={`rounded-[10px] bg-[#f6f7f9] ${editing ? "shadow-[inset_0_0_0_1px_#c6cedb]" : ""}`}>
          <button type="button" aria-expanded={editing} onClick={() => setOpen(editing ? null : i)} className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] p-3.5 text-left hover:bg-[#edeff3] ${editing ? "rounded-b-none bg-[#edeff3]" : ""}`}>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 leading-[22px] font-[550]">
                {key === "links" && (
                  <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 shrink-0" fill={PROFILE_ICONS[name] ? "currentColor" : "none"} stroke={PROFILE_ICONS[name] ? "none" : "currentColor"} strokeWidth="2"><path d={PROFILE_ICONS[name] ?? "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"} /></svg>
                )}
                <span className="wrap-anywhere">{name}</span>
              </span>
              {text && !editing && <span className="mt-1 block leading-[22px] wrap-anywhere text-[#5b6271]">{text}</span>}
            </span>
            <Chevron className={`size-4 shrink-0 text-[#5b6271] transition-transform ${editing ? "rotate-180" : ""}`} />
          </button>
          {editing && <div className="p-3.5"><Fields section={section} at={i} entry={entry} onChange={(f, v) => edit(i, f, v)} /></div>}
          <div className="flex items-center justify-between gap-3 border-t border-[#e1e5ea] py-2.5 pr-1.5 pl-3.5">
            <p className={`text-xs leading-[18px] ${problem ? "text-[#9a5200]" : "text-[#007a51]"}`}>{problem ?? "Complete"}</p>
            {removeButton(i, name)}
          </div>
        </div>
      );
    });
  }

  return (
    <details open={key === "basics"} className="group p-card">
      <summary className={`flex h-[58px] cursor-pointer list-none items-center gap-3 rounded-xl pr-4 text-base ${movable ? "pl-12" : "pl-7"} leading-[26px] font-[550] tracking-[.06px] hover:text-brand-deep [&::-webkit-details-marker]:hidden`}>
        <span className="flex-1">{title}</span>
        <Chevron className="size-6 p-0.5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-4 px-4 pb-4">
        {body}
        {(add || removed) && (
          <div className="flex flex-wrap items-center gap-2">
            {add && (
              <button type="button" onClick={addEntry} className="p-btn text-brand-deep">
                <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>{add}
              </button>
            )}
            {removed && <button type="button" onClick={undo} className="p-btn border-0 text-brand-deep">Undo remove</button>}
          </div>
        )}
      </div>
    </details>
  );
}
