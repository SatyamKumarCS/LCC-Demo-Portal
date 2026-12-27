"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useSyncExternalStore, type FormEvent } from "react";
import { nstLogo } from "@/content/images";
import { site } from "@/content/site";
import { batchName, yearName } from "@/lib/academic-year";
import { usePortal } from "@/lib/portal";
import { initialsOf, setStudentName, useFullName } from "@/lib/student";

// At the bottom of the side menu. On phones they are in the account menu, as the bottom bar is full.
export const SUPPORT = [
  { href: "/students/concern", label: "Share a Concern", icon: <path d="M12 3l7.5 2.5v5.7c0 4.6-3 8-7.5 9.8-4.5-1.8-7.5-5.2-7.5-9.8V5.5zM12 8v4.5M12 15.8v.01" /> },
  { href: "/students/help", label: "Help & Support", icon: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9.6a2.4 2.4 0 1 1 3.5 2.1c-.8.4-1.2.9-1.2 1.8M12 16.5v.01" /></> },
];

// In the side menu on wide screens, and in the account menu on phones
export const ALUMNI = { href: "/students/alumni", label: "Alumni", icon: <><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.4-4 3-6 6.5-6s6.1 2 6.5 6M16 5.3a3.5 3.5 0 0 1 0 6.4M18.5 14.7c1.8.9 2.8 2.7 3 5.3" /></> };

// Follows the student's own clock
const greeting = () => {
  const hour = new Date().getHours();
  return hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
};
const everyMinute = (check: () => void) => {
  const timer = setInterval(check, 60_000);
  return () => clearInterval(timer);
};

export function PortalHeader({ onLogOut }: { onLogOut: () => void }) {
  const hello = useSyncExternalStore(everyMinute, greeting, () => "");
  const name = useFullName();
  const student = usePortal().portal?.student;
  const first = name.split(" ")[0];
  const menu = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    setStudentName(field.current?.value.trim().replace(/\s+/g, " ") ?? "");
    menu.current?.hidePopover();
  };

  return (
    <header className="col-span-full flex h-16 items-center justify-between gap-3 px-3 max-lg:border-b max-lg:border-line lg:pr-6 lg:pl-0">
      <div className="flex min-w-0 items-center gap-3 lg:gap-0">
        <Link href="/" aria-label={`${site.name} home page`} className="flex h-11 shrink-0 items-center gap-2.5 lg:w-[240px] lg:pl-4">
          <span className="flex h-10 items-center gap-2 sm:gap-3 lg:pl-1">
            <Image src={nstLogo} alt="" className="h-5 w-auto sm:h-[26px]" />
            <span aria-hidden className="h-5 w-px bg-rule" />
            <span className="text-base leading-none font-bold tracking-[-.04em] sm:text-xl">{site.short}</span>
          </span>
        </Link>
        <div className="min-w-0 lg:pl-4">
          <p className="flex items-center gap-3 text-lg leading-6 font-semibold max-sm:text-base max-sm:leading-5">
            <span className="truncate"><span className="max-sm:hidden">{hello || "Welcome"}</span><span className="sm:hidden">{first ? "Hi" : "Welcome"}</span>{first && <>, {first}</>}</span>
            {hello && !first && <button type="button" popoverTarget="account" className="min-h-7 shrink-0 cursor-pointer rounded-full bg-ink px-3 text-[13px] leading-5 font-[550] text-white hover:bg-brand-deep max-sm:hidden">Add your name</button>}
          </p>
          <p className="line-clamp-2 leading-5 text-slate max-sm:text-xs max-sm:leading-4 sm:line-clamp-1">{student ? <>{yearName(student.year)}, <span className="whitespace-nowrap">{batchName(student.batch)}</span></> : site.name}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button type="button" popoverTarget="account" aria-label="Your account" className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full pr-1">
          <span aria-hidden className="grid size-10 place-items-center rounded-full bg-amber text-[15px] font-semibold text-navy">
            {initialsOf(name) || <svg viewBox="0 0 24 24" className="size-6" fill="currentColor"><circle cx="12" cy="8.2" r="4.2" /><path d="M3.5 21c.6-4.9 4-7.4 8.5-7.4s7.9 2.5 8.5 7.4z" /></svg>}
          </span>
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 10 5 5 5-5" /></svg>
        </button>
      </div>

      <div ref={menu} id="account" popover="auto" onToggle={(e) => { if (e.newState === "open" && !name) field.current?.focus(); }} className="fixed inset-auto top-[70px] right-3 m-0 w-[min(calc(100vw-24px),300px)] rounded-xl border border-line bg-white p-4 text-ink shadow-[0_12px_32px_#16191d26]">
        <form onSubmit={saveName}>
          <label htmlFor="student-name" className="mb-1 block font-[550]">Your name</label>
          <div className="flex gap-2">
            <input ref={field} key={name} id="student-name" defaultValue={name} autoComplete="name" maxLength={60} className="p-field min-w-0" />
            <button type="submit" className="p-btn p-btn-main">Save</button>
          </div>
        </form>
        <div className="mt-3 grid gap-1 border-t border-line pt-3 lg:hidden">
          {[ALUMNI, ...SUPPORT].map((s) => (
            <Link key={s.href} href={s.href} scroll={false} onClick={() => menu.current?.hidePopover()} className="flex min-h-11 items-center gap-3 rounded-lg px-2 font-[550] hover:bg-paper">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{s.icon}</svg>{s.label}
            </Link>
          ))}
        </div>
        <button type="button" onClick={() => { menu.current?.hidePopover(); onLogOut(); }} className="p-btn mt-3 w-full text-bad">Log out</button>
      </div>
    </header>
  );
}
