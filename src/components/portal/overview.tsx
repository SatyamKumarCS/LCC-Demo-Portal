"use client";

import Link from "next/link";
import { useState } from "react";
import { BarList } from "@/components/charts/bar-list";
import { ChartCard, ChartEmpty } from "@/components/charts/chart-card";
import { DayStrip } from "@/components/charts/day-strip";
import { SkillCells } from "@/components/charts/skill-cells";
import { ActivityCalendar } from "@/components/portal/activity-calendar";
import { PortalWait } from "@/components/portal/portal-wait";
import { ProfileCard } from "@/components/portal/profile-card";
import { Upcoming } from "@/components/portal/upcoming";
import { YearGuide } from "@/components/portal/year-guide";
import type { Job } from "@/content/jobs";
import { roles } from "@/content/site";
import { KINDS, nameOn, useCommunity } from "@/lib/community";
import { DAY, timeLeft, useJobRows, type JobRow } from "@/lib/job-rows";
import { ago, day } from "@/lib/now";
import { usePortal } from "@/lib/portal";
import { prep, usePrep } from "@/lib/prep";

const MORE = "inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline";
function Matches({ rows, ready }: { rows: JobRow[]; ready: boolean }) {
  const open = rows.filter((r) => !r.closed && r.percent !== null).sort((a, b) => b.percent! - a.percent!).slice(0, 6);
  return (
    <ChartCard
      title="Where you fit best" note="Share of each job’s skills that your default resume shows"
      table={{ head: ["Job", "Company", "Match", "Missing"], rows: open.map((r) => [r.job.role, r.job.company, `${r.percent}%`, r.match!.missing.join(", ") || "Nothing"]) }}
    >
      {!ready ? <ChartEmpty><p>Add education, a project or your skills to your resume, and every open job is compared with it here.</p><Link href="/students/resume" scroll={false} className="p-btn p-btn-main">Open resume</Link></ChartEmpty>
        : !open.length ? <ChartEmpty><p>No open jobs right now. New ones show here as companies share them.</p></ChartEmpty>
        : <BarList bars={open.map((r) => ({
          id: r.job.id, name: r.job.role, sub: r.job.company, value: r.percent!, href: `/students/jobs?job=${r.job.id}`, tag: r.applied && "applied",
          tip: <>
            <strong className="font-semibold">{r.match!.found.length} of {r.match!.found.length + r.match!.missing.length} skills</strong><br />
            {r.match!.missing.length ? `Missing: ${r.match!.missing.join(", ")}` : "Your resume shows all of them"}
          </>,
        }))} />}
    </ChartCard>
  );
}

function ClosingSoon({ rows }: { rows: JobRow[] }) {
  const open = rows.filter((r) => !r.closed && !r.applied).sort((a, b) => a.left - b.left);
  const soon = (r: JobRow) => r.left < 3 * DAY;
  return (
    <ChartCard
      title="Closing soon" note="Open jobs you haven’t applied to" className="bg-amber! [&_.text-slate]:text-ink"
      table={{ head: ["Job", "Company", "Apply by"], rows: open.map((r) => [r.job.role, r.job.company, day(r.job.closes)]) }}
    >
      {!open.length ? <ChartEmpty><p>Nothing is closing. You’ve applied to every open job, or none are open.</p></ChartEmpty> : (
        <>
          <DayStrip marks={open.map((r) => ({ id: r.job.id, name: r.job.role, days: r.left / DAY, label: timeLeft(r), soon: soon(r) }))} />
          <ul className="mt-4">
            {open.slice(0, 4).map((r) => (
              <li key={r.job.id} className="border-t border-ink/20">
                <Link href={`/students/jobs?job=${r.job.id}`} scroll={false} className="group/job flex min-h-[58px] items-center justify-between gap-4 py-2">
                  <span className="min-w-0 leading-5"><span className="block truncate font-semibold group-hover/job:underline">{r.job.role}</span><span className="block truncate text-sm">{r.job.company}</span></span>
                  <span className={`shrink-0 text-sm font-semibold whitespace-nowrap ${soon(r) ? "rounded-full bg-white px-2.5 py-1 text-bad" : ""}`}>{timeLeft(r)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </ChartCard>
  );
}

function Readiness() {
  const { role, done } = usePrep();
  const rows = roles.map((r) => ({ name: r.name, chosen: r.name === role, cells: r.skills.map((s) => ({ name: s, done: done.includes(s) })) }));
  const share = (r: (typeof rows)[number]) => r.cells.filter((c) => c.done).length / r.cells.length;
  return (
    <ChartCard
      title="Role readiness" note="One square for each skill. Select one when you have practised it"
      table={{ head: ["Role", "Practised", "To practise"], rows: rows.map((r) => [r.name, `${Math.round(share(r) * 100)}%`, r.cells.filter((c) => !c.done).map((c) => c.name).join(", ") || "Nothing"]) }}
      action={<Link href="/students/preparation" scroll={false} className={MORE}>Practise</Link>}
    >
      <SkillCells rows={rows} onToggle={(skill) => prep.write({ role, done: done.includes(skill) ? done.filter((s) => s !== skill) : [...done, skill] })} />
    </ChartCard>
  );
}

function Applied({ rows }: { rows: JobRow[] }) {
  const mine = rows.filter((r) => r.applied).sort((a, b) => b.applied!.at - a.applied!.at);
  const stages = [["Sent", mine.length], ["Still open", mine.filter((r) => !r.closed).length], ["Closed, result to come", mine.filter((r) => r.closed).length]] as const;
  return (
    <ChartCard title="Applications" action={mine.length > 0 && <Link href="/students/jobs?tab=mine" scroll={false} className={MORE}>See all</Link>}>
      {!mine.length ? <ChartEmpty><p>You haven’t applied to any jobs yet.</p><Link href="/students/jobs" scroll={false} className="p-btn p-btn-main">See open jobs</Link></ChartEmpty> : (
        <>
          <dl className="grid grid-cols-3 gap-3">
            {stages.map(([name, n]) => <div key={name} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-2.5"><dt className="text-sm leading-[1.25] text-slate">{name}</dt><dd className="text-4xl leading-none font-semibold tracking-tight pb-1.5">{n}</dd></div>)}
          </dl>
          <ul className="mt-5">
            {mine.slice(0, 3).map((r) => (
              <li key={r.job.id} className="flex min-h-[58px] items-center justify-between gap-4 border-t border-line py-2">
                <span className="min-w-0 leading-5"><span className="block truncate font-semibold">{r.job.role}</span><span className="block truncate text-sm text-slate">{r.job.company}</span></span>
                <span className="shrink-0 text-sm text-slate">{day(r.applied!.at)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </ChartCard>
  );
}

function Latest({ now }: { now: number }) {
  const posts = useCommunity().posts.toSorted((a, b) => b.at - a.at).slice(0, 3);
  return (
    <ChartCard title="From the community" action={<Link href="/students/community" scroll={false} className={MORE}>See all</Link>}>
      {!posts.length ? <ChartEmpty><p>No posts yet. Ask the first question.</p><Link href="/students/community" scroll={false} className="p-btn p-btn-main">Open community</Link></ChartEmpty> : (
        <ul className="grid gap-x-8 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id} className="border-t border-rule pt-3 pb-2">
              <p className="text-sm text-slate">{KINDS.find((k) => k.key === p.kind)!.label}</p>
              <Link href={`/students/community?post=${p.id}`} scroll={false} className="mt-1 block leading-6 font-semibold underline-offset-4 hover:underline">{p.title}</Link>
              <p className="mt-1.5 text-sm text-slate">{nameOn(p)}, {ago(p.at, now)}</p>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  );
}

const VIEWS = ["Best fit", "Closing soon", "Applications", "Role readiness", "Community"] as const;

// One block at a time, so the page stays short
function Work({ rows, ready, now }: { rows: JobRow[]; ready: boolean; now: number }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Best fit");
  return (
    <section aria-label="Jobs and progress" className="flex min-w-0 flex-col gap-2 xl:col-span-7 [&>section]:flex-1">
      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
        {VIEWS.map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="min-h-10 cursor-pointer rounded-full px-3.5 text-sm font-semibold hover:bg-white aria-pressed:bg-ink aria-pressed:text-white pointer-coarse:min-h-11">{v}</button>)}
      </div>
      {view === "Best fit" ? <Matches rows={rows} ready={ready} />
        : view === "Closing soon" ? <ClosingSoon rows={rows} />
        : view === "Applications" ? <Applied rows={rows} />
        : view === "Role readiness" ? <Readiness />
        : <Latest now={now} />}
    </section>
  );
}

export function Overview({ jobs, sample }: { jobs: Job[]; sample: boolean }) {
  const { rows, ready, now } = useJobRows(jobs);
  const { portal, error } = usePortal();
  return (
    <div className="grid gap-3 px-3 pb-6 sm:px-5">
      {(sample || portal?.sample) && <p className="justify-self-start rounded-full bg-warn-soft px-4 py-1.5 text-sm text-warn max-sm:rounded-2xl">Demo: milestones, events and jobs are samples. What you register for is saved only in this browser.</p>}
      {/* Everything below is about this student, so it waits until the page is running in their browser */}
      {now > 0 && (
        <>
          {!portal ? <PortalWait error={error} /> : (
            <div data-row className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,1fr)_352px]">
              <div className="grid min-w-0 grid-cols-1 gap-3">
                <ProfileCard portal={portal} now={now} />
                <Upcoming activities={portal.activities} now={now} />
              </div>
              <ActivityCalendar activities={portal.activities} jobs={rows.filter((r) => !r.closed)} now={now} />
            </div>
          )}
          <div data-row className="grid grid-cols-1 gap-3 xl:grid-cols-12">
            {portal && <YearGuide year={portal.student.year} now={now} className="xl:col-span-5" />}
            <Work rows={rows} ready={ready} now={now} />
          </div>
        </>
      )}
    </div>
  );
}
