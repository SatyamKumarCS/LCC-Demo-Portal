"use client";

import Link from "next/link";
import { useState } from "react";
import { RegisterButton } from "@/components/portal/register-button";
import { DAY, type JobRow } from "@/lib/job-rows";
import type { MyActivity } from "@/lib/portal-types";
import { clock, dateKey, shortDay } from "@/lib/when";

type Item = { id: string; at: string; title: string; type: keyof typeof TYPES; activity?: MyActivity; href?: string };
const TYPES = {
  contest: { name: "Contest", dot: "bg-brand" },
  placement: { name: "Placement", dot: "bg-brick" },
  event: { name: "Event", dot: "bg-amber" },
  job: { name: "Job closes", dot: "bg-ink" },
};
const LISTED = 5;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Months and days are counted in UTC here, as plain calendar dates
const keyOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const long = (key: string, how: Intl.DateTimeFormatOptions) => new Date(`${key}T00:00Z`).toLocaleDateString("en-IN", { ...how, timeZone: "UTC" });

// A month at a glance and what is coming up. Choosing a day lists only that day.
export function ActivityCalendar({ activities, jobs, now }: { activities: MyActivity[]; jobs: JobRow[]; now: number }) {
  const today = dateKey(now);
  const [shift, setShift] = useState(0);
  const [picked, setPicked] = useState("");
  const [all, setAll] = useState(false);

  const items: Item[] = [
    ...activities.map((a): Item => ({ id: a.id, at: a.starts, title: a.title, type: a.kind, activity: a })),
    ...jobs.filter((r) => !r.applied).map(({ job }): Item => ({ id: job.id, at: job.closes, title: `${job.role}, ${job.company}`, type: "job", href: `/students/jobs?job=${job.id}` })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const byDay = Map.groupBy(items, (i) => dateKey(i.at));

  const [year, month] = today.split("-").map(Number);
  const first = keyOf(year, month - 1 + shift, 1);
  const [y, m] = first.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(`${first}T00:00Z`).getUTCDay() + 6) % 7;

  const coming = items.filter((i) => Date.parse(i.activity?.ends ?? i.at) > now);
  const list = picked ? byDay.get(picked) ?? [] : all ? coming : coming.slice(0, LISTED);
  const go = (by: number) => { setShift(shift + by); setPicked(""); };
  const arrow = "grid size-10 cursor-pointer place-items-center rounded-full hover:bg-paper pointer-coarse:size-11";

  return (
    <section aria-labelledby="calendar" className="@container p-card p-4 sm:p-5">
      {/* The month and the list sit side by side where the card is wide */}
      <div className="@2xl:grid @2xl:grid-cols-2 @2xl:gap-8">
      <div>
      <div className="flex items-center justify-between">
        <h2 id="calendar" className="text-[1.45rem] leading-7"><span className="sr-only">Calendar, </span><span aria-live="polite">{long(first, { month: "long", year: "numeric" })}</span></h2>
        <div className="-mr-2 flex">
          <button type="button" aria-label="Previous month" onClick={() => go(-1)} className={arrow}><svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m14 6-6 6 6 6" /></svg></button>
          <button type="button" aria-label="Next month" onClick={() => go(1)} className={arrow}><svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m10 6 6 6-6 6" /></svg></button>
        </div>
      </div>
      <div className="mt-1.5 grid grid-cols-7 text-center text-sm">
        {WEEKDAYS.map((d) => <span key={d} aria-hidden className="pb-1 text-xs text-slate">{d}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const key = keyOf(y, m - 1, i + 1);
          const on = byDay.get(key) ?? [];
          const box = `relative mx-auto grid size-9 place-items-center rounded-full pointer-coarse:size-11 ${key === today ? "font-bold not-aria-pressed:bg-amber not-aria-pressed:text-ink!" : ""}`;
          return (
            <span key={key} style={i ? undefined : { gridColumnStart: offset + 1 }}>
              {on.length ? (
                <button type="button" aria-pressed={picked === key} aria-label={`${long(key, { day: "numeric", month: "long" })}, ${on.length} ${on.length === 1 ? "item" : "items"}`} onClick={() => setPicked(picked === key ? "" : key)} className={`${box} cursor-pointer pb-1.5 font-semibold hover:bg-brand-mist aria-pressed:bg-ink aria-pressed:text-white`}>
                  {i + 1}
                  <span aria-hidden className="absolute bottom-1 flex gap-0.5">{on.slice(0, 3).map((item) => <span key={item.id} className={`size-1.5 rounded-full ${TYPES[item.type].dot} ${picked === key ? "ring-1 ring-white" : ""}`} />)}</span>
                </button>
              ) : <span className={`${box} text-slate`}>{i + 1}</span>}
            </span>
          );
        })}
      </div>
      <ul aria-hidden className="mt-2 flex flex-wrap gap-x-3 text-xs leading-5 text-slate">{Object.values(TYPES).map((t) => <li key={t.name} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${t.dot}`} />{t.name}</li>)}</ul>
      </div>

      <div>
      <div className="mt-3 flex min-h-9 items-center justify-between gap-3 border-t border-line pt-2 @2xl:mt-0 @2xl:border-0 @2xl:pt-0">
        <h3 className="font-semibold">{picked ? long(picked, { weekday: "long", day: "numeric", month: "long" }) : "Upcoming activity"}</h3>
        {picked ? <button type="button" onClick={() => setPicked("")} className="min-h-9 cursor-pointer text-[13px] font-semibold underline-offset-4 hover:underline">Show all</button>
          : coming.length > LISTED && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="min-h-9 cursor-pointer text-[13px] font-semibold underline-offset-4 hover:underline">{all ? "Show less" : `Show all ${coming.length}`}</button>}
      </div>
      {!list.length && <p className="py-3 text-slate">Nothing is coming up yet.</p>}
      <ul className={all && !picked ? "max-h-[360px] overflow-y-auto" : ""} tabIndex={all && !picked ? 0 : undefined} aria-label={all && !picked ? "All upcoming activity" : undefined}>
        {list.map((i) => {
          const left = Date.parse(i.at) - now;
          return (
            <li key={i.id} className="flex items-center gap-3 border-t border-line py-2 first:border-0">
              <span aria-hidden className={`h-9 w-1.5 shrink-0 rounded-full ${TYPES[i.type].dot}`} />
              <span className="min-w-0 flex-1 leading-5">
                {i.href ? <Link href={i.href} scroll={false} className="block font-semibold hover:underline">{i.title}</Link> : <span className="block font-semibold">{i.title}</span>}
                <span className="block text-[13px] text-slate"><span className="sr-only">{TYPES[i.type].name}, </span>{i.type === "job" && "Closes "}{shortDay(i.at)}, {clock(i.at)}{left > 0 && left < DAY && ", soon"}</span>
              </span>
              {i.activity && <span className="shrink-0"><RegisterButton activity={i.activity} brief /></span>}
            </li>
          );
        })}
      </ul>
      </div>
      </div>
    </section>
  );
}
