"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Pick } from "@/components/pick";
import type { Alum } from "@/content/alumni";
import { campusPhotos, companyLogos } from "@/content/images";
import { campuses } from "@/content/site";
import { safeLink } from "@/lib/safe-link";
import { initialsOf } from "@/lib/student";

type Filter = "branch" | "batch" | "company" | "campus";
const FILTERS: Filter[] = ["branch", "batch", "company", "campus"];
const NONE: Record<Filter, string> = { branch: "", batch: "", company: "", campus: "" };

const campusOf = (name?: string) => {
  const i = campuses.findIndex(([n]) => n === name);
  return i < 0 ? null : { photo: campusPhotos[i], city: campuses[i][1] };
};
// Initials take these in turn
const COLOURS = ["bg-brand-deep text-white", "bg-navy text-white", "bg-amber text-navy", "bg-[#0b7a5b] text-white"];

const Icon = ({ children, className = "size-5" }: { children: ReactNode; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

function Card({ person, colour }: { person: Alum; colour: string }) {
  const linkedin = safeLink(person.linkedin);
  const campus = campusOf(person.campus);
  const logo = companyLogos.find((c) => c.name.toLowerCase() === person.company.toLowerCase())?.logo;
  const action = "flex min-h-12 flex-1 items-center justify-center gap-2 font-[600] -outline-offset-3 transition-colors";
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[inset_0_0_0_1px_#e1e5ea] transition duration-300 hover:shadow-[inset_0_0_0_1px_#8fc1ff,0_16px_32px_-16px_#00245240] motion-safe:hover:-translate-y-0.5 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0">
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start gap-4">
          {person.photo
            ? <Image src={person.photo} alt="" className="size-16 shrink-0 rounded-2xl bg-brand-soft object-cover object-top" />
            : <span aria-hidden className={`grid size-16 shrink-0 place-items-center rounded-2xl text-xl font-[650] ${colour}`}>{initialsOf(person.name)}</span>}
          <div className="min-w-0 flex-1 wrap-anywhere">
            <h3 className="text-lg leading-6 font-[650]">{person.name}</h3>
            <p className="mt-0.5 text-[15px] leading-5 text-[#434a57]">{person.role}</p>
            <p className="mt-2 flex items-center gap-2 leading-5 font-[600]">
              {logo
                ? <Image src={logo} alt="" className="size-6 shrink-0 rounded object-contain" />
                : <Icon className="size-[18px] text-brand"><path d="M4 20V5.5L13 3v17M13 9h7v11M3 20h18M7.5 8.5h2M7.5 12h2M7.5 15.5h2M16.5 13v.01M16.5 16.5v.01" /></Icon>}
              {person.company}
            </p>
          </div>
        </div>
        {(person.branch || person.batch || person.campus) && (
          <div className="mt-auto pt-5">
            <div className="flex items-center gap-3 border-t border-[#edeff3] pt-4">
              {campus && <Image src={campus.photo} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 text-[13px] leading-5 wrap-anywhere text-[#5b6271]">
                <p className="font-[550] text-[#16191d]">{[person.branch, person.batch].filter(Boolean).join(", ")}</p>
                <p>{person.campus}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      {(person.email || linkedin) && (
        <div className="flex divide-x divide-[#e1e5ea] border-t border-[#e1e5ea]">
          {person.email && (
            <a href={`mailto:${person.email}`} title={person.email} className={`${action} hover:bg-[#f6f7f9]`}>
              <Icon className="size-[18px]"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></Icon>Email<span className="sr-only"> {person.name}</span>
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer" className={`${action} text-brand-deep hover:bg-brand-deep hover:text-white`}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor"><path d="M4.5 9h3.2v10.5H4.5zM6.1 4a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM9.8 9h3v1.45c.5-.9 1.6-1.7 3.2-1.7 3.2 0 3.9 2 3.9 4.8v5.95h-3.2v-5.3c0-1.3-.1-2.7-1.75-2.7s-1.95 1.25-1.95 2.6v5.4H9.8z" /></svg>
              LinkedIn<span className="sr-only"> profile of {person.name}, opens in a new tab</span>
            </a>
          )}
        </div>
      )}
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
  const pick = (key: Filter, label: string, all: string) => values(key).length > 0 && (
    <div className="grid gap-2 *:[label]:grid"><p aria-hidden className="font-[600] max-xl:hidden">{label}</p><Pick label={label} value={picked[key]} set={(v) => set(key, v)} options={[["", all], ...values(key).map((v): [string, string] => [v, v])]} /></div>
  );
  const found = people.filter((p) => matches(p));
  const filtered = !!words || FILTERS.some((key) => picked[key]);
  const clear = () => { setQuery(""); setPicked(NONE); };
  const branches = values("branch");
  const places = values("campus");

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[264px_minmax(0,1fr)] xl:gap-x-7">
      <div className="min-w-0 xl:col-start-2">
        <h2 className="text-[26px] leading-8 font-[650] tracking-[-0.01em] text-balance sm:text-[30px] sm:leading-9">Talk to someone who’s been in your seat</h2>
        <div className="relative mt-4">
          <Icon className="pointer-events-none absolute top-1/2 left-5 size-[22px] -translate-y-1/2 text-brand-deep"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
          <input type="search" aria-label="Search name, company or role" placeholder="Search name, company or role" value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 w-full rounded-2xl border border-[#c6cedb] bg-white pr-5 pl-[52px] text-base text-ellipsis transition-shadow outline-none placeholder:text-[#6b7385] hover:border-brand focus:border-brand focus:shadow-[0_0_0_4px_#0673f92e]" />
        </div>
        {branches.length > 0 && (
          <fieldset className="mt-4 min-w-0">
            <legend className="sr-only">Branch</legend>
            <div className="flex gap-x-6 overflow-x-auto border-b border-[#cfd9e6]">
              {["", ...branches].map((branch) => (
                <label key={branch} className="relative flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border-b-[3px] border-transparent font-[550] whitespace-nowrap text-[#5b6271] transition-colors hover:text-[#16191d] has-checked:border-brand has-checked:text-brand-deep has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-amber">
                  <input type="radio" name="branch" checked={picked.branch === branch} onChange={() => set("branch", branch)} className="sr-only" />
                  {branch || "All branches"}<span className="text-[13px] font-[450] text-[#5b6271]">{count("branch", branch)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:sticky xl:top-5 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:gap-6 xl:rounded-2xl xl:bg-white xl:p-5 xl:shadow-[inset_0_0_0_1px_#e1e5ea]">
        {places.length > 0 && (
          <fieldset className="min-w-0">
            <legend className="mb-2 font-[600]">Campus</legend>
            <div className="relative flex gap-2 overflow-x-auto p-0.5 xl:-mx-2 xl:grid xl:gap-1">
              {["", ...places].map((name) => {
                const campus = campusOf(name);
                return (
                  <label key={name} className="relative flex w-[212px] shrink-0 cursor-pointer items-center gap-3 rounded-xl bg-white p-2 shadow-[inset_0_0_0_1px_#e1e5ea] transition-colors hover:bg-[#f6f7f9] has-checked:bg-[#e5f1ff] has-checked:shadow-[inset_0_0_0_1.5px_#0673f9] has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-amber xl:w-auto xl:shadow-none">
                    <input type="radio" name="campus" checked={picked.campus === name} onChange={() => set("campus", name)} className="sr-only" />
                    {campus
                      ? <Image src={campus.photo} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                      : <span className="grid h-11 w-14 shrink-0 place-items-center rounded-lg bg-brand-soft text-navy"><Icon><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Icon></span>}
                    <span className="min-w-0 flex-1 text-[13px] leading-[17px] font-[550]">{name || "All campuses"}{campus && <span className="block font-[450] text-[#5b6271]">{campus.city}</span>}</span>
                    <span className="pr-1 text-[13px] text-[#5b6271]">{count("campus", name)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
        <div className="flex flex-wrap gap-2.5 xl:grid xl:gap-5">
          {pick("batch", "Batch", "All batches")}
          {pick("company", "Company", "All companies")}
        </div>
      </div>

      <div className="min-w-0 xl:col-start-2">
        <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
          <p role="status" className="text-[#434a57]">{found.length} {found.length === 1 ? "person" : "people"}</p>
          {filtered && <button type="button" onClick={clear} className="min-h-8 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Clear all</button>}
        </div>
        {found.length ? (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">{found.map((p) => <Card key={`${p.name} ${p.company}`} person={p} colour={COLOURS[people.indexOf(p) % COLOURS.length]} />)}</ul>
        ) : (
          <div className="rounded-2xl bg-white px-6 py-14 text-center shadow-[inset_0_0_0_1px_#e1e5ea]"><p className="text-lg font-[600]">No alumni match</p><p className="mt-1 text-[#5b6271]">Try another branch, campus, batch or company.</p><button type="button" onClick={clear} className="p-btn mt-4">Show everyone</button></div>
        )}
      </div>
    </div>
  );
}
