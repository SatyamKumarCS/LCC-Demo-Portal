"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Pick } from "@/components/portal/pick";
import type { Alum } from "@/content/alumni";
import { companyLogos } from "@/content/images";
import { safeLink } from "@/lib/safe-link";
import { initialsOf } from "@/lib/student";

type Filter = "branch" | "batch" | "company" | "campus";
const FILTERS: Filter[] = ["branch", "batch", "company", "campus"];
const NONE: Record<Filter, string> = { branch: "", batch: "", company: "", campus: "" };

// Initials take these in turn
const COLOURS = ["bg-brand-deep text-white", "bg-navy text-white", "bg-amber text-navy", "bg-good text-white"];

const Icon = ({ children, className = "size-5" }: { children: ReactNode; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

const SHOWN = 24;

function Card({ person, colour }: { person: Alum; colour: string }) {
  const linkedin = safeLink(person.linkedin);
  const logo = companyLogos.find((c) => c.name.toLowerCase() === person.company.toLowerCase())?.logo;
  const action = "grid size-11 place-items-center rounded-full transition-colors";
  return (
    <li className="flex min-w-0 gap-3.5 rounded-[20px] bg-white p-4 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0 transition duration-300">
      {person.photo
        ? <Image src={person.photo} alt="" className="tile-arch h-16 w-14 shrink-0 bg-brand-soft object-cover object-top" />
        : <span aria-hidden className={`tile-arch grid h-16 w-14 shrink-0 place-items-center pt-1.5 text-lg font-[650] ${colour}`}>{initialsOf(person.name)}</span>}
      <div className="min-w-0 flex-1 leading-5 wrap-anywhere">
        <h2 className="text-base leading-5 font-[650]">{person.name}</h2>
        <p className="mt-1">{person.role}</p>
        <p className="flex items-center gap-1.5 font-[600]">{logo && <Image src={logo} alt="" className="size-4 shrink-0 rounded-sm object-contain" />}{person.company}</p>
        <p className="mt-1.5 text-[13px] leading-[18px] text-slate">{[person.branch, person.batch].filter(Boolean).join(", ")}{person.campus && <span className="block">{person.campus}</span>}</p>
      </div>
      <div className="-m-1.5 flex shrink-0 flex-col gap-0.5">
        {person.email && (
          <a href={`mailto:${person.email}`} title={person.email} aria-label={`Email ${person.name}`} className={`${action} hover:bg-paper`}>
            <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></Icon>
          </a>
        )}
        {linkedin && (
          <a href={linkedin} target="_blank" rel="noreferrer" title="LinkedIn" aria-label={`LinkedIn profile of ${person.name}, opens in a new tab`} className={`${action} text-brand-deep hover:bg-brand-mist`}>
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M4.5 9h3.2v10.5H4.5zM6.1 4a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM9.8 9h3v1.45c.5-.9 1.6-1.7 3.2-1.7 3.2 0 3.9 2 3.9 4.8v5.95h-3.2v-5.3c0-1.3-.1-2.7-1.75-2.7s-1.95 1.25-1.95 2.6v5.4H9.8z" /></svg>
          </a>
        )}
      </div>
    </li>
  );
}

export function AlumniList({ people }: { people: Alum[] }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(NONE);
  const values = (key: Filter) => [...new Set(people.flatMap((p) => p[key] ?? []))].sort((a, b) => (key === "batch" ? b.localeCompare(a) : a.localeCompare(b)));
  const words = query.trim().toLowerCase();
  const matches = (p: Alum, skip?: Filter) =>
    FILTERS.every((key) => key === skip || !picked[key] || p[key] === picked[key]) &&
    [p.name, p.company, p.role, p.branch, p.campus, p.batch].join(" ").toLowerCase().includes(words);
  // How many people a choice would list, with the other filters as they are
  const count = (key: Filter, value: string) => people.filter((p) => matches(p, key) && (!value || p[key] === value)).length;
  const set = (key: Filter, value: string) => setPicked({ ...picked, [key]: value });
  const [all, setAll] = useState(false);
  // Each choice says how many people it would list
  const pick = (key: Filter, label: string, every: string) => values(key).length > 0 && (
    <Pick label={label} value={picked[key]} set={(v) => set(key, v)} options={[["", every], ...values(key).map((v): [string, string] => [v, `${v} (${count(key, v)})`])]} />
  );
  const found = people.filter((p) => matches(p));
  const filtered = !!words || FILTERS.some((key) => picked[key]);
  const clear = () => { setQuery(""); setPicked(NONE); };
  const listed = all ? found : found.slice(0, SHOWN);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 max-sm:[&>label]:w-[calc(50%-4px)] sm:[&>label]:max-w-[158px] [&_select]:w-full">
        <div className="relative min-w-[min(100%,260px)] flex-1 max-sm:w-full max-sm:flex-none">
          <Icon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-brand-deep"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
          <input type="search" aria-label="Search name, company or role" placeholder="Search name, company or role" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 w-full rounded-full border border-rule bg-white pr-4 pl-11 text-base text-ellipsis placeholder:text-slate hover:border-brand" />
        </div>
        {pick("branch", "Branch", "All branches")}
        {pick("campus", "Campus", "All campuses")}
        {pick("batch", "Batch", "All batches")}
        {pick("company", "Company", "All companies")}
      </div>
      <div className="my-2 flex min-h-9 items-center gap-4">
        <p role="status" className="text-slate">{found.length} {found.length === 1 ? "person" : "people"}</p>
        {filtered && <button type="button" onClick={clear} className="min-h-9 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Clear all</button>}
      </div>
      {found.length ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{listed.map((p) => <Card key={`${p.name} ${p.company}`} person={p} colour={COLOURS[people.indexOf(p) % COLOURS.length]} />)}</ul>
      ) : (
        <div className="p-card px-6 py-14 text-center"><p className="text-lg font-[600]">No alumni match</p><p className="mt-1 text-slate">Try another branch, campus, batch or company.</p><button type="button" onClick={clear} className="p-btn mt-4">Show everyone</button></div>
      )}
      {found.length > listed.length && <button type="button" onClick={() => setAll(true)} className="p-btn mx-auto mt-4 flex">Show all {found.length}</button>}
    </>
  );
}
