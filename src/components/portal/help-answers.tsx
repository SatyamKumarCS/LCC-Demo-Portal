"use client";

import Link from "next/link";
import { useState } from "react";
import { helpTopics } from "@/content/support";

export function HelpAnswers() {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const topics = helpTopics
    .map((t) => ({ ...t, items: t.items.filter((i) => words.every((w) => `${t.title} ${i.q} ${i.a}`.toLowerCase().includes(w))) }))
    .filter((t) => t.items.length);
  const count = topics.reduce((n, t) => n + t.items.length, 0);

  return (
    <>
      <h2 className="text-[26px] leading-8 font-[650] tracking-[-0.01em] text-balance xl:text-[30px] xl:leading-9">What can we help with?</h2>
      <div className="relative mt-4">
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-5 size-[22px] -translate-y-1/2 text-brand-deep" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input type="search" aria-label="Search help" placeholder="Search help, like withdraw or ATS" value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 w-full rounded-2xl border border-[#c6cedb] bg-white pr-5 pl-[52px] text-base text-ellipsis transition-shadow outline-none placeholder:text-[#6b7385] hover:border-brand focus:border-brand focus:shadow-[0_0_0_4px_#0673f92e]" />
      </div>
      <p role="status" className={words.length ? "mt-3 text-[#434a57]" : "sr-only"}>{words.length > 0 && (count ? `${count} ${count === 1 ? "answer" : "answers"}` : "No answers match. Try another word, or ask the team below.")}</p>
      {topics.map((topic) => (
        <section key={topic.title} aria-label={topic.title} className="mt-7 grid grid-cols-1 gap-x-8 gap-y-3 lg:grid-cols-[190px_minmax(0,1fr)]">
          <h3 className="text-[17px] leading-7 font-[650] lg:pt-3">{topic.title}</h3>
          <div className="divide-y divide-[#edeff3] rounded-2xl bg-white shadow-[inset_0_0_0_1px_#e1e5ea]">
            {topic.items.map((item) => (
              <details key={item.q} className="group px-5">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] leading-6 font-[600] transition-colors hover:text-brand-deep [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-brand-deep transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                </summary>
                <div className="max-w-[68ch] pb-5 text-[15px] leading-6 text-[#434a57]">
                  <p>{item.a}</p>
                  {item.link && <Link href={item.link.href} scroll={false} className="mt-2 inline-flex min-h-8 items-center font-[600] text-brand-deep underline underline-offset-4">{item.link.label}</Link>}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
