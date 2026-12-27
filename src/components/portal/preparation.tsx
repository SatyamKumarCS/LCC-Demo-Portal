"use client";

import Image from "next/image";
import { ICONS } from "@/components/ui/skill";
import { practice, roles } from "@/content/site";
import { prep, usePrep } from "@/lib/prep";

export function Preparation() {
  const { role: chosen, done } = usePrep();
  const role = roles.find((r) => r.name === chosen) ?? roles[0];
  const count = role.skills.filter((s) => done.includes(s)).length;

  const toggle = (skill: string) =>
    prep.write({ role: role.name, done: done.includes(skill) ? done.filter((s) => s !== skill) : [...done, skill] });

  return (
    <>
      <fieldset data-row>
        <legend className="text-base font-[550]">Which role are you preparing for?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {roles.map((r) => (
            <label key={r.name} className="p-btn relative has-checked:border-brand has-checked:bg-brand-mist has-checked:text-brand-deep has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-amber">
              <input type="radio" name="prep-role" checked={role.name === r.name} onChange={() => prep.write({ role: r.name, done })} className="sr-only" />
              {r.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div data-row className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-base font-[550]">Skills for {role.name === "AI and machine learning" ? role.name : role.name.toLowerCase()}</h2>
        <p role="status" className="text-slate">{count} of {role.skills.length} done</p>
      </div>
      <div aria-hidden data-row className="mt-3 h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full origin-left rounded-full bg-brand transition-transform duration-500" style={{ transform: `scaleX(${count / role.skills.length})` }} />
      </div>

      <ul data-row className="mt-5 grid gap-3 xl:grid-cols-2">
        {role.skills.map((skill) => {
          const finished = done.includes(skill);
          const source = practice[skill];
          return (
            <li key={skill} className="flex min-h-[74px] items-center gap-4 p-card py-3 pr-4 pl-2">
              <label className="relative flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-lg pl-3 has-focus-visible:outline-3 has-focus-visible:outline-amber">
                <input type="checkbox" checked={finished} onChange={() => toggle(skill)} className="peer sr-only" />
                <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-md border-[1.5px] border-[#8e97a8] peer-checked:border-brand peer-checked:bg-brand [&>svg]:scale-0 [&>svg]:transition-transform peer-checked:[&>svg]:scale-100">
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                </span>
                {ICONS[skill] && <Image src={ICONS[skill]} alt="" className="size-6 shrink-0" />}
                <span className="text-base font-[550]">{skill}<span className="sr-only"> done</span></span>
              </label>
              {source && (
                <a href={source.url} target="_blank" rel="noreferrer" className="p-btn shrink-0 text-brand-deep" aria-label={`Practise ${skill} on ${source.name}, opens in a new tab`}>
                  <span className="max-w-[17ch] truncate">{source.name}</span>
                  <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 16 17 7M9 7h8v8" /></svg>
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
