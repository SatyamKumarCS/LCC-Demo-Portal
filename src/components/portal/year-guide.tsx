"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { roleModels, yearGuide } from "@/content/year-guide";
import { batchName, yearName, yearOf } from "@/lib/academic-year";

// Advice for the student's own academic year, with the other years one press away
export function YearGuide({ year, now, className = "" }: { year: number; now: number; className?: string }) {
  const own = Math.min(year, yearGuide.length);
  const [other, setOther] = useState<{ from: number; show: number } | null>(null);
  const shown = other?.from === own ? other.show : own; // back to your own year when your batch changes
  const guide = yearGuide[shown - 1];
  const people = roleModels.filter((p) => yearOf(p.batch, now) === shown);
  return (
    <section aria-labelledby="year-guide" className={`flex flex-col rounded-[20px] bg-ink p-5 text-white sm:p-6 ${className}`}>
      <div role="group" aria-label="Academic year" className="-mx-1 flex flex-wrap gap-1">
        {yearGuide.map((_, i) => (
          <button key={i} type="button" aria-pressed={shown === i + 1} onClick={() => setOther({ from: own, show: i + 1 })} className="min-h-9 cursor-pointer rounded-full px-3 text-[13px] font-semibold hover:bg-white/12 aria-pressed:bg-white aria-pressed:text-ink pointer-coarse:min-h-11">
            {yearName(i + 1)}{i + 1 === own && <span className="sr-only">, your year</span>}
          </button>
        ))}
      </div>
      <h2 id="year-guide" className="mt-4 text-[1.7rem] leading-[1.05]">{guide.title}</h2>
      {people.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {people.map((p) => (
            <li key={p.name} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 max-sm:flex-col max-sm:items-start">
              <Image src={p.photo} alt="" className="tile-arch h-14 w-12 shrink-0 bg-sky object-cover object-top" />
              <span className="min-w-0 text-[13px] leading-[18px]"><span className="block text-[15px] leading-5 font-semibold">{p.name}</span>{p.text}<span className="block text-sky">{batchName(p.batch)}</span></span>
            </li>
          ))}
        </ul>
      )}
      {guide.fact && <p className="mt-3 leading-[1.4] text-sky">{guide.fact}</p>}
      <ul className="mt-3">
        {guide.tips.map((t) => (
          <li key={t.text} className="flex items-center justify-between gap-4 border-t border-white/20 py-2 leading-5">
            <span>{t.text}</span>
            <Link href={t.href} scroll={false} className="inline-flex min-h-9 shrink-0 items-center text-[13px] font-semibold text-sky underline-offset-4 hover:underline pointer-coarse:min-h-11">{t.action}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
