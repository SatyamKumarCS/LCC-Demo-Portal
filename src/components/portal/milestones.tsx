"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PortalWait } from "@/components/portal/portal-wait";
import { RegisterButton } from "@/components/portal/register-button";
import { day, useNow } from "@/lib/now";
import { usePortal } from "@/lib/portal";
import { currentOf, isComplete, shareOf, type Domain, type Milestone, type MyActivity } from "@/lib/portal-types";
import { clock, shortDay } from "@/lib/when";

function Row({ milestone: m, current, contest }: { milestone: Milestone; current: boolean; contest?: MyActivity }) {
  const status = isComplete(m) ? "Complete" : current ? "In progress" : m.done ? "Started" : "Not started";
  return (
    <li className="grid gap-x-4 gap-y-2.5 border-t border-line py-4 first:border-0 first:pt-0 last:pb-0 sm:grid-cols-[56px_minmax(0,1fr)_180px]">
      <span className={`grid h-14 w-14 place-items-center text-lg font-semibold ${isComplete(m) ? "tile-arch bg-brand-deep text-white" : current ? "tile-circle bg-amber" : "tile-circle tile-slot"}`}>{m.code}</span>
      <div className="min-w-0">
        <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base leading-6 font-semibold">{m.title}
          <span className={`rounded-full px-2.5 py-0.5 text-xs leading-5 ${isComplete(m) ? "bg-good-soft text-good" : current ? "bg-warn-soft text-warn" : "bg-paper text-slate"}`}>{status}</span>
        </h3>
        <p className="text-slate">{m.covers.join(", ")}</p>
        {contest && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl bg-brand-mist px-3 py-2">
            <p className="min-w-[180px] flex-1 leading-5"><span className="block font-semibold">{contest.title}</span><span className="text-[13px] text-slate">{shortDay(contest.starts)}, {clock(contest.starts)}</span></p>
            <RegisterButton activity={contest} />
          </div>
        )}
      </div>
      <div className="text-[13px] leading-5">
        <p className="flex justify-between gap-3"><span>{m.done} of {m.of} tasks</span><span className="font-semibold">{Math.round((m.done / m.of) * 100)}%</span></p>
        <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-paper"><span className={`grow-in block h-full rounded-full ${isComplete(m) ? "bg-brand-deep" : "bg-brand"}`} style={{ width: `${(m.done / m.of) * 100}%` }} /></span>
        {m.completedOn && <p className="mt-1 text-slate">Finished {day(m.completedOn)}</p>}
      </div>
    </li>
  );
}

const tally = (d: Domain) => `${d.milestones.filter(isComplete).length} of ${d.milestones.length} complete`;

export function Milestones() {
  const { portal, error } = usePortal();
  const now = useNow();
  const asked = useSearchParams().get("domain");
  if (!portal || !now) return <div className="px-5 pb-6"><PortalWait error={error} /></div>;

  const { domains, activities, sample } = portal;
  const domain = domains.find((d) => d.key === asked) ?? domains[0];
  const current = currentOf(domain);
  const contests = activities.filter((a) => a.domain === domain.key && Date.parse(a.ends) > now);
  return (
    <div className="grid gap-3 px-3 pb-6 sm:px-5">
      {sample && <p className="justify-self-start rounded-full bg-warn-soft px-4 py-1.5 text-sm text-warn max-sm:rounded-2xl">Sample progress. The Newton portal isn’t connected yet.</p>}
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[300px_minmax(0,1fr)]">
        <nav aria-label="Domains" className="min-w-0">
          <ul className="flex gap-2 max-xl:overflow-x-auto max-xl:pb-1 xl:flex-col">
            {domains.map((d) => (
              <li key={d.key} className="max-xl:w-[190px] max-xl:shrink-0">
                <Link href={`/students/milestones?domain=${d.key}`} scroll={false} replace aria-current={d === domain ? "true" : undefined} className="block h-full rounded-[20px] bg-white p-4 -outline-offset-3 transition-colors hover:bg-brand-mist aria-[current]:bg-ink aria-[current]:text-white">
                  <span className="flex items-baseline justify-between gap-3"><span className="leading-5 font-semibold">{d.name}</span><span className="text-xl leading-6 font-semibold tracking-tight">{shareOf(d)}%</span></span>
                  <span className="mt-1 block text-[13px] leading-[18px] opacity-80">{tally(d)}</span>
                  <span aria-hidden className="mt-2.5 grid grid-flow-col gap-1">{d.milestones.map((m) => <span key={m.code} className="h-2 overflow-hidden rounded-full bg-current/15"><span className="block h-full rounded-full bg-brand" style={{ width: `${(m.done / m.of) * 100}%` }} /></span>)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="domain" className="min-w-0 p-card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="domain" className="text-2xl leading-8">{domain.name}</h2>
            <p className="text-slate">{tally(domain)}{current && `. Now on ${current.code}`}</p>
          </div>
          <ol>{domain.milestones.map((m) => <Row key={domain.key + m.code} milestone={m} current={m === current} contest={contests.find((a) => a.milestone === m.code)} />)}</ol>
        </section>
      </div>
    </div>
  );
}
