"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useSyncExternalStore, type FormEvent } from "react";
import { nstLogo } from "@/content/images";
import { roles, site } from "@/content/site";
import { usePrep } from "@/lib/prep";
import { fullName, isFilled, personal, useDraft } from "@/lib/resume-draft";
import { initialsOf, setStudentName, useStudentName } from "@/lib/student";

// At the bottom of the side menu. On phones they are in the account menu, as the bottom bar is full.
export const SUPPORT = [
  { href: "/students/concern", label: "Share a Concern", icon: <path d="M12 3l7.5 2.5v5.7c0 4.6-3 8-7.5 9.8-4.5-1.8-7.5-5.2-7.5-9.8V5.5zM12 8v4.5M12 15.8v.01" /> },
  { href: "/students/help", label: "Help & Support", icon: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9.6a2.4 2.4 0 1 1 3.5 2.1c-.8.4-1.2.9-1.2 1.8M12 16.5v.01" /></> },
];

// Follows the student's own clock
const greeting = () => {
  const hour = new Date().getHours();
  return hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
};
const everyMinute = (check: () => void) => {
  const timer = setInterval(check, 60_000);
  return () => clearInterval(timer);
};

// What a first resume needs, in the order we suggest
const BASICS = [
  ["basics", "your contact details"], ["education", "your education"], ["projects", "a project"],
  ["skills", "your skills"], ["links", "your GitHub or LinkedIn"], ["summary", "a short summary"],
];

export function PortalHeader({ onLogOut }: { onLogOut: () => void }) {
  const hello = useSyncExternalStore(everyMinute, greeting, () => "");
  const draft = useDraft();
  const saved = useStudentName();
  const name = saved || fullName(personal(draft, ""));
  const first = name.split(" ")[0];
  const prep = usePrep();
  const role = roles.find((r) => r.name === prep.role);
  const missing = BASICS.filter(([key]) => !draft[key]?.some(isFilled));
  const skill = role?.skills.find((s) => !prep.done.includes(s));
  const next = missing.length ? `Next, add ${missing[0][1]} to your resume.`
    : !role ? "Your resume has the basics. Now pick a role to prepare for."
    : skill ? `Your resume has the basics. Next, practise ${skill}.`
    : "Your resume and skills are ready. Check the job board.";
  const menu = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    setStudentName(field.current?.value.trim().replace(/\s+/g, " ") ?? "");
    menu.current?.hidePopover();
  };

  return (
    <header className="col-span-full flex h-16 items-center justify-between gap-3 border-b border-[#d5e3f5] bg-white px-3 lg:pl-0">
      <div className="flex min-w-0 items-center gap-3 lg:gap-0">
        <Link href="/" aria-label={`${site.name} home page`} className="flex h-11 shrink-0 items-center gap-2.5 lg:w-[240px] lg:pl-4">
          <span className="flex h-10 items-center gap-2 sm:gap-3 lg:pl-1">
            <Image src={nstLogo} alt="" className="h-5 w-auto sm:h-[26px]" />
            <span aria-hidden className="h-5 w-px bg-[#c9d3df]" />
            <span className="font-wide text-base leading-none font-extrabold tracking-[-.02em] text-brand-deep sm:text-xl">{site.short}</span>
          </span>
        </Link>
        <div className="min-w-0 lg:pl-4">
          <p className="flex items-center gap-3 text-lg leading-6 font-semibold max-sm:text-base max-sm:leading-5">
            <span className="truncate"><span className="max-sm:hidden">{hello || "Welcome"}</span><span className="sm:hidden">{first ? "Hi" : "Welcome"}</span>{first && <>, <span className="text-brand-deep">{first}</span></>}</span>
            {hello && !first && <button type="button" popoverTarget="account" className="min-h-7 shrink-0 cursor-pointer rounded-lg bg-brand px-3 text-[13px] leading-5 font-[550] text-white hover:bg-brand-deep max-sm:hidden">Add your name</button>}
          </p>
          <p className="line-clamp-2 leading-5 text-[#4d5564] max-sm:text-xs max-sm:leading-4 sm:line-clamp-1">{next}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button type="button" popoverTarget="account" aria-label="Your account" className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full pr-1">
          <span aria-hidden className="grid size-10 place-items-center rounded-full bg-amber text-[15px] font-semibold text-navy">
            {initialsOf(name) || <svg viewBox="0 0 24 24" className="size-6" fill="currentColor"><circle cx="12" cy="8.2" r="4.2" /><path d="M3.5 21c.6-4.9 4-7.4 8.5-7.400s7.9 2.5 8.5 7.400z" /></svg>}
          </span>
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 10 5 5 5-5" /></svg>
        </button>
      </div>

      <div ref={menu} id="account" popover="auto" onToggle={(e) => { if (e.newState === "open" && !name) field.current?.focus(); }} className="fixed inset-auto top-[70px] right-3 m-0 w-[min(calc(100vw-24px),300px)] rounded-xl border border-[#e1e5ea] bg-white p-4 text-[#16191d] shadow-[0_12px_32px_#16191d26]">
        <form onSubmit={saveName}>
          <label htmlFor="student-name" className="mb-1 block font-[550]">Your name</label>
          <div className="flex gap-2">
            <input ref={field} key={name} id="student-name" defaultValue={name} autoComplete="name" maxLength={60} className="p-field min-w-0" />
            <button type="submit" className="p-btn p-btn-main">Save</button>
          </div>
        </form>
        <div className="mt-3 grid gap-1 border-t border-[#e1e5ea] pt-3 lg:hidden">
          {SUPPORT.map((s) => (
            <Link key={s.href} href={s.href} scroll={false} onClick={() => menu.current?.hidePopover()} className="flex min-h-11 items-center gap-3 rounded-lg px-2 font-[550] hover:bg-[#f6f7f9]">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{s.icon}</svg>{s.label}
            </Link>
          ))}
        </div>
        <button type="button" onClick={() => { menu.current?.hidePopover(); onLogOut(); }} className="p-btn mt-3 w-full text-[#b3261e]">Log out</button>
      </div>
    </header>
  );
}
