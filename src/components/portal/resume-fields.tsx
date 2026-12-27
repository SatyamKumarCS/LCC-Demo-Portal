"use client";

import { useRef, useState } from "react";
import { month } from "@/lib/resume-draft";

const NAMES = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

// Picks a month and year. Values look like "2024-08".
export function MonthField({ id, value, disabled, onChange }: { id: string; value: string; disabled?: boolean; onChange: (value: string) => void }) {
  const [year, setYear] = useState<number | null>(null); // the year on show, or null when closed
  const button = useRef<HTMLButtonElement>(null);
  const close = () => { setYear(null); button.current?.focus(); };
  const arrow = "grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[#edeff3] pointer-coarse:size-11";

  return (
    <div
      className="relative"
      onKeyDown={(e) => { if (e.key === "Escape" && year) { e.stopPropagation(); close(); } }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setYear(null); }}
    >
      <button
        ref={button} id={id} type="button" disabled={disabled} aria-expanded={year !== null} aria-labelledby={`${id}-label ${id}`}
        onClick={() => setYear(year ? null : Number(value.slice(0, 4)) || new Date().getFullYear())}
        className="p-field flex cursor-pointer items-center justify-between text-left disabled:cursor-not-allowed"
      >
        <span className={value || disabled ? "" : "text-[#6b7385]"}>{disabled ? "Present" : month(value) || "Pick a month"}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] shrink-0 text-[#5b6271]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" /></svg>
      </button>
      {year !== null && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setYear(null)} />
          <div role="group" aria-label="Pick a month" className="absolute top-full left-0 z-30 mt-1 w-[236px] rounded-xl border border-[#e1e5ea] bg-white p-3 shadow-[0_12px_32px_#16191d26] group-data-[side=right]/half:right-0 group-data-[side=right]/half:left-auto">
            <div className="mb-2 flex items-center justify-between">
              <button type="button" aria-label="Year before" onClick={() => setYear(year - 1)} className={arrow}><svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m14 7-5 5 5 5" /></svg></button>
              <span aria-live="polite" className="font-[550]">{year}</span>
              <button type="button" aria-label="Year after" onClick={() => setYear(year + 1)} className={arrow}><svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10 7 5 5-5 5" /></svg></button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {NAMES.map((m) => {
                const option = `${year}-${m}`;
                return <button key={m} type="button" aria-label={month(option, true)} aria-pressed={option === value} onClick={() => { onChange(option); close(); }} className="min-h-9 cursor-pointer rounded-lg hover:bg-[#e5f1ff] aria-pressed:bg-brand-deep aria-pressed:text-white pointer-coarse:min-h-11">{month(option).slice(0, 3)}</button>;
              })}
            </div>
            {value && <button type="button" onClick={() => { onChange(""); close(); }} className="mt-2 min-h-9 w-full cursor-pointer rounded-lg font-[550] text-brand-deep hover:bg-[#e5f1ff]">Clear date</button>}
          </div>
        </>
      )}
    </div>
  );
}

// Blue tags. The value is a comma-separated list.
export function TagField({ id, value, placeholder, onChange }: { id: string; value: string; placeholder?: string; onChange: (value: string) => void }) {
  const [text, setText] = useState("");
  const tags = value.split(",").map((t) => t.trim()).filter(Boolean);
  const input = useRef<HTMLInputElement>(null);

  const add = (typed: string) => {
    const seen = new Set(tags.map((t) => t.toLowerCase()));
    const fresh = typed.split(",").map((t) => t.trim()).filter((t) => t && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));
    if (fresh.length) onChange([...tags, ...fresh].join(", "));
    setText("");
  };

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) input.current?.focus(); }} className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#c6cedb] bg-white px-2.5 py-[7px] focus-within:border-brand focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-brand">
      {tags.map((tag) => (
        <span key={tag} className="flex min-h-6 items-center rounded-md bg-[#e5f1ff] pl-2 text-xs leading-[18px] text-brand-deep">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => { onChange(tags.filter((t) => t !== tag).join(", ")); input.current?.focus(); }} className="grid size-6 cursor-pointer place-items-center rounded-md hover:bg-[#c2ddff] pointer-coarse:size-9">
            <svg aria-hidden viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m2 2 8 8M10 2l-8 8" /></svg>
          </button>
        </span>
      ))}
      <input
        ref={input} id={id} value={text} autoComplete="off" placeholder={tags.length ? "Add more" : placeholder}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(text); }
          if (e.key === "Backspace" && !text && tags.length) onChange(tags.slice(0, -1).join(", "));
        }}
        onBlur={() => add(text)}
        className="min-h-6 min-w-[12ch] flex-1 outline-none placeholder:text-[#6b7385] pointer-coarse:min-h-9 pointer-coarse:text-base"
      />
    </div>
  );
}
