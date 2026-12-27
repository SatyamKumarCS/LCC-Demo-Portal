"use client";

import Link from "next/link";
import { BarList } from "@/components/charts/bar-list";
import { ChartCard, ChartEmpty } from "@/components/charts/chart-card";
import { DayStrip } from "@/components/charts/day-strip";
import { SkillCells } from "@/components/charts/skill-cells";
import { useReport, verdict } from "@/components/portal/ats-panel";
import { CtaParts } from "@/components/ui/arrow-link";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import type { Job } from "@/content/jobs";
import { roles } from "@/content/site";
import { KINDS, nameOn, useCommunity } from "@/lib/community";
import { DAY, timeLeft, useJobRows, type JobRow } from "@/lib/job-rows";
import { useNextStep, type Step } from "@/lib/next-step";
import { ago, day } from "@/lib/now";
import { prep, usePrep } from "@/lib/prep";

const MORE = "inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline";
const FRAMES: [Shape, Fill][] = [["arch", "brick"], ["leaf", "brand"], ["circle", "amber"], ["arch", "white"], ["square", "ink"]];

// The student's five steps as a row of slots. A step fills its slot when it is done.
function NextStep({ steps, next }: { steps: Step[]; next?: Step }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section aria-labelledby="next-step" className="flex flex-col justify-between gap-8 rounded-[28px] bg-sky p-5 sm:p-8">
      <div>
        <p className="hand -rotate-2 origin-left">{next ? "next step" : "all in place"}</p>
        <h2 id="next-step" className="mt-3 max-w-[16ch] text-[clamp(1.9rem,3.6vw,3.3rem)] leading-[1.02] font-semibold tracking-[-0.045em]!">{next?.title ?? "You’re ready. Keep applying"}</h2>
        <Link href={next?.href ?? "/students/jobs"} scroll={false} className="cta mt-6"><CtaParts>{next?.action ?? "See open jobs"}</CtaParts></Link>
      </div>
      <div>
        <p className="text-sm font-semibold">{done} of {steps.length} steps done</p>
        <ol className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
          {steps.map((s, i) => {
            const [shape, fill] = FRAMES[i];
            return (
              <li key={s.name} className="min-w-0">
                <Link href={s.href} scroll={false} className="group/step block rounded-lg">
                  <span className={`relative grid aspect-square max-w-24 place-items-center overflow-hidden ${s.done ? `slot-in ${SHAPES[shape]} ${FILLS[fill]}` : `tile-slot transition-colors group-hover/step:bg-white/50 ${s === next ? "border-solid! border-ink! bg-white/50" : ""}`}`}>
                    {s.done
                      ? <svg aria-hidden viewBox="0 0 24 24" className={`w-1/3 ${fill === "ink" || fill === "brand" ? "text-white" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.6"><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>
                      : <span aria-hidden className="text-lg font-semibold sm:text-2xl">{i + 1}</span>}
                  </span>
                  <span className="mt-2 block text-[13px] leading-[1.2] font-semibold group-hover/step:underline max-sm:sr-only">{s.name}</span>
                  <span className="mt-0.5 block text-[13px] leading-[1.3] max-sm:sr-only">{s.done && <span className="sr-only">Done, </span>}{s.detail}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function ResumeScore() {
  const { score, groups } = useReport();
  const parts = groups.map((g) => ({ title: g.title, got: g.checks.reduce((n, c) => n + c.got, 0), of: g.checks.reduce((n, c) => n + c.of, 0) }));
  return (
    <section aria-labelledby="score" className="flex flex-col justify-between gap-6 rounded-[28px] bg-ink p-5 text-white sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <h2 id="score" className="text-lg leading-6 font-semibold">Resume score</h2>
        <Link href="/students/resume" scroll={false} className={`${MORE} -mt-2.5`}>Open</Link>
      </div>
      <p className="leading-none">
        <span className="text-[clamp(5rem,9vw,8rem)] leading-[0.8] font-semibold tracking-[-0.06em]">{score}</span>
        <span className="ml-2 text-lg">of 100</span>
        <span className="mt-4 block text-lg text-sky">{verdict(score)}</span>
      </p>
      <dl className="grid gap-3">
        {parts.map((p) => (
          <div key={p.title} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm leading-5">
            <dt>{p.title}</dt><dd className="font-semibold">{p.got}/{p.of}</dd>
            <div aria-hidden className="col-span-2 h-2 rounded-r bg-white/18"><div className="grow-in h-full rounded-r bg-sky" style={{ width: `${(p.got / p.of) * 100}%` }} /></div>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Matches({ rows, ready }: { rows: JobRow[]; ready: boolean }) {
  const open = rows.filter((r) => !r.closed && r.percent !== null).sort((a, b) => b.percent! - a.percent!).slice(0, 6);
  return (
    <ChartCard
      title="Where you fit best" note="Share of each job’s skills that your default resume shows" className="xl:col-span-7"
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
      title="Closing soon" note="Open jobs you haven’t applied to" className="bg-amber! xl:col-span-5 [&_.text-slate]:text-ink"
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
      title="Role readiness" note="One square for each skill. Select one when you have practised it" className="xl:col-span-7"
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
    <ChartCard title="Applications" className="xl:col-span-5" action={mine.length > 0 && <Link href="/students/jobs?tab=mine" scroll={false} className={MORE}>See all</Link>}>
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
    <ChartCard title="From the community" className="xl:col-span-12" action={<Link href="/students/community" scroll={false} className={MORE}>See all</Link>}>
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

export function Overview({ jobs, sample }: { jobs: Job[]; sample: boolean }) {
  const { rows, ready, now } = useJobRows(jobs);
  const { steps, next } = useNextStep();
  return (
    <div className="grid gap-3 px-3 pt-2 pb-6 sm:px-5">
      {sample && <p className="justify-self-start rounded-full bg-warn-soft px-4 py-1.5 text-sm text-warn max-sm:rounded-2xl">Jobs and posts here are samples from made-up companies and people.</p>}
      {/* Everything below is read from this browser, so it waits until the page is running there */}
      {now > 0 && (
        <>
          <div data-row className="grid gap-3 xl:grid-cols-[1.7fr_1fr]"><NextStep steps={steps} next={next} /><ResumeScore /></div>
          <div data-row className="grid gap-3 xl:grid-cols-12">
            <Matches rows={rows} ready={ready} />
            <ClosingSoon rows={rows} />
            <Readiness />
            <Applied rows={rows} />
            <Latest now={now} />
          </div>
        </>
      )}
    </div>
  );
}
