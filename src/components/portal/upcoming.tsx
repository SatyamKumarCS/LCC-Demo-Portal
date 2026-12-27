"use client";

import { useState } from "react";
import { RegisterButton } from "@/components/portal/register-button";
import type { MyActivity } from "@/lib/portal-types";
import { clock, dayNumber, monthShort, shortDay } from "@/lib/when";

const KINDS = { contest: { name: "Contests", tile: "tile-arch pt-2 bg-brand-deep text-white", card: "bg-brand-mist" }, placement: { name: "Placements", tile: "rounded-[24%] bg-brick", card: "bg-[#fdebe5]" }, event: { name: "Events", tile: "tile-circle w-16! h-16! bg-amber", card: "bg-[#fff3d9]" } };
type Kind = keyof typeof KINDS;
const SHOWN = 4;

export function Upcoming({ activities, now }: { activities: MyActivity[]; now: number }) {
  const [kind, setKind] = useState<Kind | "">("");
  const [all, setAll] = useState(false);
  const coming = activities.filter((a) => Date.parse(a.ends) > now).sort((a, b) => Date.parse(a.starts) - Date.parse(b.starts));
  const found = coming.filter((a) => !kind || a.kind === kind);
  // Closed ones you didn't join go last, so the first cards are ones you can act on
  const closed = (a: MyActivity) => !a.registeredAt && Date.parse(a.registerBy) <= now;
  const listed = [...found.filter((a) => !closed(a)), ...found.filter(closed)];

  return (
    <section aria-labelledby="register" className="p-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="register" className="text-[1.45rem] leading-7">Register for Upcoming Contests &amp; Events</h2>
        <div role="group" aria-label="Show" className="-mx-1 flex flex-wrap gap-1">
          {(["", ...Object.keys(KINDS)] as (Kind | "")[]).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="min-h-9 cursor-pointer rounded-full px-3 text-[13px] font-semibold hover:bg-paper aria-pressed:bg-ink aria-pressed:text-white pointer-coarse:min-h-11">{k ? KINDS[k].name : "All"}</button>
          ))}
        </div>
      </div>
      {!listed.length && <p className="mt-4 rounded-2xl border border-dashed border-rule p-6">Nothing here right now. New ones show as they are announced.</p>}
      <ul className={`mt-4 grid gap-2.5 md:grid-cols-2 ${all ? "" : "max-md:[&>li:nth-child(n+3)]:hidden"}`}>
        {(all ? listed : listed.slice(0, SHOWN)).map((a) => (
          <li key={a.id} className={`flex gap-3.5 rounded-2xl p-3.5 ${KINDS[a.kind].card}`}>
            <span aria-hidden className={`grid h-[68px] w-14 shrink-0 content-center justify-items-center ${KINDS[a.kind].tile}`}>
              <span className="text-xl leading-none font-semibold">{dayNumber(a.starts)}</span><span className="text-xs leading-4">{monthShort(a.starts)}</span>
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="leading-5 font-semibold">{a.title}</h3>
              <p className="mt-0.5 text-[13px] leading-[18px]">{a.about}</p>
              <p className="mt-1 text-[13px] leading-[18px] text-slate">{shortDay(a.starts)}, {clock(a.starts)} to {clock(a.ends)}, {a.where}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 pt-2">
                <RegisterButton activity={a} />
                {!a.registeredAt && !closed(a) && <span className="text-[13px] text-slate">by {shortDay(a.registerBy)}, {clock(a.registerBy)}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {listed.length > 2 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`mt-2 -mb-2 min-h-11 ${listed.length > SHOWN ? "" : "md:hidden"} cursor-pointer text-sm font-semibold underline-offset-4 hover:underline`}>{all ? "Show fewer" : `Show all ${listed.length}`}</button>}
    </section>
  );
}
