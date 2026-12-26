"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Job } from "@/content/jobs";
import { apply, useApplications, withdraw, type Application } from "@/lib/applications";
import { Pick } from "@/components/pick";
import { matchJob, type Report } from "@/lib/ats";
import { useCommunity } from "@/lib/community";
import { day, useNow } from "@/lib/now";
import { isFilled, openResume, resumeSide, resumeTitle, setJob, useMainResume } from "@/lib/resume-draft";
import { colourOf, initialsOf, useStudentName } from "@/lib/student";

type Match = Report["job"];
type Row = { job: Job; match: Match; percent: number | null; closed: boolean; left: number; applied?: Application };

const time = (at: string) => new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const placeOf = (job: Job) => [...new Set([job.city, job.country])].filter(Boolean).join(", ");
const jobText = (job: Job) => [job.role, job.about, ...job.work, ...job.looksFor, `Skills: ${job.stack.join(", ")}`].join("\n");

const Icon = ({ children, className = "size-5" }: { children: ReactNode; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

const CARD = "rounded-2xl bg-white shadow-[inset_0_0_0_1px_#e1e5ea]";
const MAIN = "flex min-h-12 w-full items-center justify-center rounded-xl px-4 text-center text-base font-[600] transition-colors";

function Logo({ job, className = "size-14 text-lg" }: { job: Job; className?: string }) {
  return job.logo
    ? <Image src={job.logo} alt="" className={`shrink-0 rounded-2xl object-contain ${className}`} />
    : <span aria-hidden className={`grid shrink-0 place-items-center rounded-2xl font-[650] ${colourOf(job.company)} ${className}`}>{initialsOf(job.company)}</span>;
}

// How much of the job the default resume covers
function MatchRing({ percent, className = "size-14" }: { percent: number; className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center ${className} ${percent >= 70 ? "text-[#12a873]" : percent >= 40 ? "text-brand" : "text-[#e09000]"}`}>
      <svg aria-hidden viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="5">
        <circle cx="28" cy="28" r="25" stroke="#e1e8f1" />
        {percent > 0 && <circle cx="28" cy="28" r="25" stroke="currentColor" strokeLinecap="round" pathLength="100" strokeDasharray={`${percent} 100`} />}
      </svg>
      <span className="text-[13px] leading-none font-[650] text-[#16191d]">{percent}%</span>
    </span>
  );
}

const PAY = <><rect x="3" y="6.5" width="18" height="11" rx="2" /><circle cx="12" cy="12" r="2.3" /></>;
const PIN = <><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>;
const CLOCK = <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>;
const BAG = <><rect x="3" y="7.5" width="18" height="12" rx="2" /><path d="M8.5 7.5V5h7v2.5M3 12.5h18" /></>;
const TICK = <path d="m5 12.5 4.5 4.5L19 7.5" />;

// "3 days left"
function timeLeft({ closed, left }: Row) {
  if (closed) return "Closed";
  const hours = Math.floor(left / 3_600_000), days = Math.floor(hours / 24);
  const [n, unit] = days ? [days, "day"] : [Math.max(hours, 1), "hour"];
  return `${n} ${unit}${n === 1 ? "" : "s"} left`;
}
const urgency = ({ closed, left }: Row) => (closed ? "text-[#5b6271]" : left < 3 * 86_400_000 ? "text-[#8f4a00]" : "text-[#16191d]");

// Skills your resume already shows are green, with a tick
function Skills({ list, found }: { list: string[]; found: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {list.map((skill) => {
        const have = found.includes(skill);
        return <li key={skill} className={`flex items-center gap-1 rounded-full px-2.5 text-[13px] leading-7 font-[550] ${have ? "bg-[#d9fced] text-[#00613f]" : "bg-[#edf1f7] text-[#434a57]"}`}>{have && <Icon className="size-3.5">{TICK}</Icon>}{skill}{have && <span className="sr-only">, in your resume</span>}</li>;
      })}
    </ul>
  );
}

const Tile = ({ icon, label, tone = "", children }: { icon: ReactNode; label: string; tone?: string; children: ReactNode }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-xl bg-[#f4f7fb] p-3.5">
    <Icon className="mt-0.5 size-5 text-brand-deep">{icon}</Icon>
    <div className="min-w-0"><dt className="text-[13px] leading-5 text-[#5b6271]">{label}</dt><dd className={`leading-5 font-[600] wrap-anywhere ${tone}`}>{children}</dd></div>
  </div>
);
const Tiles = ({ row }: { row: Row }) => (
  <dl className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
    <Tile icon={PAY} label="Pay">{row.job.pay}</Tile>
    <Tile icon={PIN} label="Location">{placeOf(row.job)}<span className="block font-[450] text-[#5b6271]">{row.job.mode}</span></Tile>
    <Tile icon={BAG} label="Type">{row.job.type}{row.job.duration && <span className="block font-[450] text-[#5b6271]">{row.job.duration}</span>}</Tile>
    <Tile icon={CLOCK} label={row.closed ? "Closed on" : "Apply by"} tone={urgency(row)}>{day(row.job.closes)}, {time(row.job.closes)}{!row.closed && <span className="block font-[450]">{timeLeft(row)}</span>}</Tile>
  </dl>
);

function Details({ row, resume, ready, sample, onClose, onTrack }: { row: Row; resume: ReturnType<typeof useMainResume>; ready: boolean; sample: boolean; onClose: () => void; onTrack?: () => void }) {
  const { job, match, percent, closed, applied } = row;
  const box = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const router = useRouter();
  const about = useCommunity().posts.filter((p) => p.company?.toLowerCase() === job.company.toLowerCase()).length;
  const resumeName = resumeTitle(resume, useStudentName());
  useEffect(() => { box.current?.showModal(); }, []);

  const applyNow = () => {
    apply(job.id, resumeName);
    requestAnimationFrame(() => status.current?.focus());
  };
  const improve = () => {
    openResume(resume.id);
    setJob(resume.id, jobText(job));
    resumeSide.write("ats");
    router.push("/students/resume");
  };
  const list = (items: string[]) => <ul className="grid list-disc gap-1.5 pl-5 marker:text-brand">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
  const parts: [string, ReactNode][] = [
    ["About the role", job.about],
    ["What you’ll do", list(job.work)],
    ["What they look for", list(job.looksFor)],
    ["Mode of interview", job.interview],
    ["Interview process", (
      <ol key="rounds" className="grid">{job.rounds.map((r, i) => (
        <li key={i} className="relative flex items-center gap-3 pb-4 last:pb-0">
          {i < job.rounds.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-0.5 bg-[#d5e3f5]" />}
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-deep text-xs font-[650] text-white">{i + 1}</span>{r}
        </li>
      ))}</ol>
    )],
  ];

  return (
    <dialog
      ref={box} aria-labelledby="job-role" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[600px] animate-[slide-in_.28s_cubic-bezier(.2,.8,.3,1)] bg-white p-0 text-[#16191d] backdrop:bg-navy/60 motion-reduce:animate-none"
    >
      <div className="flex h-full flex-col">
        <div className="relative z-1 shrink-0 px-5 pt-5 pb-4 shadow-[0_6px_14px_-8px_#00245233] sm:px-7">
          <div className="flex items-start gap-4">
            <Logo job={job} />
            <div className="min-w-0 flex-1 wrap-anywhere">
              <h2 id="job-role" className="text-[22px] leading-7 font-[650] tracking-[-0.01em]">{job.role}</h2>
              <p className="text-[15px] text-[#5b6271]">{job.company}</p>
            </div>
            <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="-mt-1 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-[#edeff3]"><Icon className="size-6"><path d="M6 6l12 12M18 6 6 18" /></Icon></button>
          </div>
        </div>

        {/* Focusable so it can be scrolled from the keyboard */}
        <div tabIndex={0} role="region" aria-label="Job details" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 -outline-offset-3 sm:px-7">
          <Tiles row={row} />
          {match && (
            <section aria-labelledby="match-title" className="mt-2.5 rounded-xl bg-brand-mist p-4 sm:p-5">
              {ready && percent !== null ? (
                <>
                  <div className="flex items-center gap-4">
                    <MatchRing percent={percent} className="size-16" />
                    <div className="min-w-0">
                      <h3 id="match-title" className="text-base leading-6 font-[600]">Your resume shows {match.found.length} of {match.found.length + match.missing.length} skills</h3>
                      <p className="wrap-anywhere text-[#5b6271]">From your default resume, {resumeName}</p>
                    </div>
                  </div>
                  <div className="mt-4"><Skills list={[...match.found, ...match.missing]} found={match.found} /></div>
                  <button type="button" onClick={improve} className="p-btn mt-4 text-brand-deep">Check my resume for this job</button>
                </>
              ) : (
                <>
                  <h3 id="match-title" className="text-base leading-6 font-[600]">See how well you match</h3>
                  <p className="text-[#5b6271]">Fill in your default resume and we’ll compare it with this job.</p>
                </>
              )}
            </section>
          )}
          {about > 0 && (
            <Link href={`/students/community?company=${encodeURIComponent(job.company)}`} className="mt-2.5 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#d5e3f5] px-4 py-2 font-[600] text-brand-deep hover:border-brand">
              {about} community {about === 1 ? "post" : "posts"} about {job.company}<Icon className="size-4"><path d="m9 6 6 6-6 6" /></Icon>
            </Link>
          )}
          {parts.map(([title, body]) => (
            <section key={title} className="border-b border-[#e1e5ea] py-6 last:border-0">
              <h3 className="mb-2.5 text-[17px] leading-6 font-[650]">{title}</h3>
              <div className="text-[15px] leading-6 text-[#434a57]">{body}</div>
            </section>
          ))}
        </div>

        <div className="relative z-1 grid shrink-0 gap-3 px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-6px_14px_-8px_#00245233] sm:px-7">
          {job.jd && (
            <a href={job.jd.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg border border-dashed border-[#c6cedb] bg-[#f6f7f9] px-4 py-3 hover:border-brand">
              <Icon className="size-7 text-[#c62f22]"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4" /></Icon>
              <span className="min-w-0"><span className="block font-[550] wrap-anywhere text-brand-deep">{job.jd.name}</span><span className="block text-xs leading-[18px] text-[#5b6271]">Added on {day(job.jd.added)}. Opens in a new tab.</span></span>
            </a>
          )}
          {applied ? (
            <>
              <p ref={status} tabIndex={-1} className={`${MAIN} bg-[#fff0cc] text-[#7a4100] outline-none`}>Waiting for shortlist</p>
              {onTrack && <button type="button" onClick={onTrack} className="p-btn text-brand-deep">See your applications</button>}
              <p className="flex flex-wrap items-center justify-between gap-x-4 text-[13px] leading-5 text-[#5b6271]">
                <span className="wrap-anywhere">Applied on {day(applied.at)} with {applied.resume}</span>
                {!closed && !job.applyUrl && <button type="button" onClick={() => withdraw(job.id)} className="min-h-9 cursor-pointer font-[550] text-[#b3261e] underline underline-offset-4 pointer-coarse:min-h-11">Withdraw</button>}
                {job.applyUrl && <button type="button" onClick={() => withdraw(job.id)} className="min-h-9 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">I haven’t applied</button>}
              </p>
            </>
          ) : closed ? (
            <p className={`${MAIN} bg-[#edeff3] text-[#5b6271]`}>Applications have closed</p>
          ) : job.applyUrl ? (
            <>
              <a href={job.applyUrl} target="_blank" rel="noreferrer" className={`${MAIN} bg-brand-deep text-white hover:bg-navy`}>Apply on the company’s site</a>
              <button type="button" onClick={applyNow} className="p-btn">I’ve applied</button>
            </>
          ) : ready ? (
            <>
              <button type="button" onClick={applyNow} className={`${MAIN} cursor-pointer bg-brand-deep text-white hover:bg-navy`}>Apply now</button>
              <p className="text-center text-[13px] leading-5 wrap-anywhere text-[#5b6271]">Uses your default resume, {resumeName}</p>
            </>
          ) : <Link href="/students/resume" className={`${MAIN} bg-brand-deep text-white hover:bg-navy`}>Build your resume to apply</Link>}
          {sample && <p className="text-center text-xs leading-[18px] text-[#7a4100]">Sample job. Nothing is sent to anyone.</p>}
        </div>
      </div>
    </dialog>
  );
}

// Filters wrap on wide screens and swipe sideways on phones
const PICKS = "relative -m-1 flex min-w-0 gap-2 p-1 max-sm:overflow-x-auto max-sm:*:shrink-0 sm:flex-wrap";
const ALL = "";
const unique = (list: string[]) => [...new Set(list)].sort();

// Search, role, location and type, which every tab has
function useFilters(rows: Row[]) {
  const [query, setQuery] = useState("");
  const [field, setField] = useState(ALL);
  const [place, setPlace] = useState(ALL);
  const [type, setType] = useState(ALL);
  const jobs = rows.map((r) => r.job);
  const same = (list: string[]) => list.map((v): [string, string] => [v, v]);
  const words = query.trim().toLowerCase();
  return {
    found: rows
      .filter(({ job }) => (!field || job.field === field) && (!type || job.type === type) && (!place || (place === "Remote" ? job.mode === "Remote" : placeOf(job) === place)))
      .filter(({ job }) => [job.company, job.role, ...job.stack].join(" ").toLowerCase().includes(words)),
    clear: () => { setQuery(""); setField(ALL); setPlace(ALL); setType(ALL); },
    search: (
      <div className="relative mt-4">
        <Icon className="pointer-events-none absolute top-1/2 left-5 size-[22px] -translate-y-1/2 text-brand-deep"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
        <input type="search" aria-label="Search company, role or skill" placeholder="Search company, role or skill" value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 w-full rounded-2xl border border-[#c6cedb] bg-white pr-5 pl-[52px] text-base text-ellipsis transition-shadow outline-none placeholder:text-[#6b7385] hover:border-brand focus:border-brand focus:shadow-[0_0_0_4px_#0673f92e]" />
      </div>
    ),
    picks: (
      <>
        <Pick label="Role" value={field} set={setField} options={[[ALL, "All roles"], ...same(unique(jobs.map((j) => j.field)))]} />
        <Pick label="Location" value={place} set={setPlace} options={[[ALL, "All locations"], ...same(unique(jobs.map(placeOf))), ...same(jobs.some((j) => j.mode === "Remote") ? ["Remote"] : [])]} />
        <Pick label="Type" value={type} set={setType} options={[[ALL, "All types"], ...same(unique(jobs.map((j) => j.type)))]} />
      </>
    ),
  };
}

const Empty = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className={`${CARD} px-6 py-14 text-center`}><p className="text-lg font-[600]">{title}</p>{children}</div>
);
const Heading = ({ children }: { children: ReactNode }) => <h2 className="text-[26px] leading-8 font-[650] tracking-[-0.01em] text-balance xl:text-[30px] xl:leading-9">{children}</h2>;

function Openings({ title, rows, ready, resumeName, onOpen, none }: { title: string; rows: Row[]; ready: boolean; resumeName: string; onOpen: (id: string) => void; none: string }) {
  const { found, clear, search, picks } = useFilters(rows);
  const [status, setStatus] = useState("open");
  const [sort, setSort] = useState("date");
  const shown = found
    .filter((r) => (status === "open" ? !r.closed : status === "closed" ? r.closed : true))
    .sort((a, b) => Number(a.closed) - Number(b.closed) || (sort === "match" && (b.percent ?? -1) - (a.percent ?? -1)) || Date.parse(a.job.closes) - Date.parse(b.job.closes));

  if (!rows.length) return <Empty title={none}><p className="mt-1 text-[#5b6271]">New roles will show here when the placement team adds them.</p></Empty>;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Heading>{title}</Heading>
        <Link href="/students/resume" className={`flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl px-4 py-1.5 leading-5 transition-colors ${ready ? `${CARD} hover:text-brand-deep` : "bg-brand-deep font-[600] text-white hover:bg-navy"}`}>
          <Icon className={`size-5 ${ready ? "text-brand-deep" : ""}`}><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4" /></Icon>
          {ready ? <span className="min-w-0"><span className="block text-xs leading-4 text-[#5b6271]">Applying with</span><span className="block font-[600] wrap-anywhere">{resumeName}</span></span> : "Fill in your resume to see your match"}
        </Link>
      </div>
      {search}
      <div className="mt-4 flex items-center gap-x-4 gap-y-2 max-sm:flex-col max-sm:items-stretch">
        <div className={PICKS}>
        <Pick label="Status" value={status} set={setStatus} options={[["open", "Open now"], ["closed", "Closed"], ["all", "Open and closed"]]} />
        {picks}
        <Pick label="Sort by" value={sort} set={setSort} options={[["date", "Closing soonest"], ["match", "Best match"]]} />
        </div>
        <p role="status" className="shrink-0 text-[#434a57] sm:ml-auto">{shown.length} {shown.length === 1 ? "job" : "jobs"}</p>
      </div>
      <div className="mt-4">
        {shown.length ? (
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {shown.map((row) => (
              <li key={row.job.id} className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[inset_0_0_0_1px_#e1e5ea] transition duration-300 hover:shadow-[inset_0_0_0_1px_#8fc1ff,0_16px_32px_-16px_#00245240] motion-safe:hover:-translate-y-0.5 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0">
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <Logo job={row.job} />
                    <div className="min-w-0 flex-1 wrap-anywhere">
                      <h3 className="text-lg leading-6 font-[650] sm:text-xl sm:leading-7">
                        <button type="button" onClick={() => onOpen(row.job.id)} className="cursor-pointer text-left transition-colors group-hover:text-brand-deep after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-amber">{row.job.role}</button>
                      </h3>
                      <p className="text-[15px] text-[#5b6271]">{row.job.company}</p>
                    </div>
                    {row.percent !== null && <span className="grid shrink-0 justify-items-center gap-1"><MatchRing percent={row.percent} /><span className="text-xs leading-4 text-[#5b6271]"><span className="sr-only">Resume </span>match</span></span>}
                  </div>
                  <p className="mt-4 text-[17px] leading-6 font-[650]"><span className="sr-only">Pay: </span>{row.job.pay}</p>
                  <div className="mt-1 mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[#434a57]">
                    <p className="flex items-center gap-1.5"><Icon className="size-[18px] text-brand">{PIN}</Icon><span className="sr-only">Location: </span>{placeOf(row.job)}, {row.job.mode}</p>
                    <p className="flex items-center gap-1.5"><Icon className="size-[18px] text-brand">{BAG}</Icon>{row.job.type}{row.job.duration && `, ${row.job.duration}`}</p>
                  </div>
                  <div className="mt-auto"><Skills list={row.job.stack} found={(ready && row.match?.found) || []} /></div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-[#edeff3] px-5 py-3 text-[13px] leading-5 sm:px-6">
                  <p className={`flex items-center gap-2 ${urgency(row)}`}><Icon className="size-[18px]">{CLOCK}</Icon><span><strong className="font-[650]">{timeLeft(row)}</strong>{row.closed ? " on " : ", apply by "}{day(row.job.closes)}, {time(row.job.closes)}</span></p>
                  <p className={`flex items-center gap-1 font-[600] ${row.applied ? "text-[#00613f]" : "text-[#5b6271]"}`}>{row.applied && <Icon className="size-4">{TICK}</Icon>}<span>{row.applied ? "Applied" : "Not applied"}</span></p>
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty title="No jobs match these filters"><button type="button" onClick={() => { clear(); setStatus("open"); }} className="p-btn mt-3">Show open jobs</button></Empty>}
      </div>
    </>
  );
}

const Waiting = () => <span className="inline-block shrink-0 rounded-full bg-[#fff0cc] px-3 text-xs leading-7 font-[600] text-[#7a4100]">Waiting for shortlist</span>;

function Step({ title, date, state, children }: { title: string; date: string; state: "done" | "now" | "next"; children?: ReactNode }) {
  const dot = { done: "bg-[#0b7a5b] text-white", now: "border-2 border-brand bg-white", next: "border-2 border-[#c6cedb] bg-white" }[state];
  return (
    <li className="group/step relative pb-8 pl-12 last:pb-0">
      <span aria-hidden className={`absolute top-8 bottom-0 left-[15px] w-0.5 group-last/step:hidden ${state === "done" ? "bg-[#0b7a5b]" : "bg-[#d5dbe4]"}`} />
      <span aria-hidden className={`absolute top-0 left-0 grid size-8 place-items-center rounded-full ${dot}`}>
        {state === "done" ? <Icon className="size-[18px]">{TICK}</Icon> : state === "now" && <span className="size-3 rounded-full bg-brand" />}
      </span>
      <h4 className={`text-base leading-8 font-[600] ${state === "next" ? "text-[#5b6271]" : ""}`}>{title}</h4>
      <p className="text-[#5b6271]">{date}</p>
      {children}
    </li>
  );
}

// Applications on the left, and how the chosen one is going on the right. Phones show one, then the other.
function Applications({ rows, sample, onOpen, onBrowse }: { rows: Row[]; sample: boolean; onOpen: (id: string) => void; onBrowse: () => void }) {
  const mine = rows.filter((r) => r.applied).sort((a, b) => b.applied!.at - a.applied!.at);
  const { found, clear, search, picks } = useFilters(mine);
  const [chosen, setChosen] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const row = found.find((r) => r.job.id === chosen) ?? found[0];

  if (!mine.length) return <Empty title="You haven’t applied to any jobs yet"><button type="button" onClick={onBrowse} className="p-btn p-btn-main mt-3">See open jobs</button></Empty>;
  const show = (id: string) => {
    setChosen(id);
    requestAnimationFrame(() => heading.current?.focus());
  };
  return (
    <>
      <div className={chosen ? "max-lg:hidden" : ""}>
        <Heading>See where each application stands</Heading>
        {search}
        <div className="mt-4 flex items-center gap-x-4 gap-y-2 max-sm:flex-col max-sm:items-stretch"><div className={PICKS}>{picks}</div><p role="status" className="shrink-0 text-[#434a57] sm:ml-auto">{found.length} {found.length === 1 ? "application" : "applications"}</p></div>
      </div>
      {!row ? <div className="mt-4"><Empty title="No applications match these filters"><button type="button" onClick={clear} className="p-btn mt-4">Clear filters</button></Empty></div> : (
        <div className={`grid grid-cols-1 items-start gap-5 lg:mt-4 lg:grid-cols-[minmax(270px,2fr)_minmax(0,3fr)] ${chosen ? "" : "mt-4"}`}>
          <ul aria-label="Your applications" className={`grid min-w-0 gap-3 ${chosen ? "max-lg:hidden" : ""}`}>
            {found.map(({ job, applied }) => (
              <li key={job.id}>
                <button type="button" aria-current={job.id === row.job.id || undefined} onClick={() => show(job.id)} className={`${CARD} flex w-full cursor-pointer items-start gap-3.5 p-4 text-left transition hover:shadow-[inset_0_0_0_1px_#8fc1ff] lg:aria-[current]:shadow-[inset_0_0_0_2px_var(--color-brand)]`}>
                  <Logo job={job} className="size-12 text-base" />
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className="block text-base leading-6 font-[650]">{job.company}</span><span className="block leading-5 text-[#434a57]">{job.role}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1"><Waiting /><span className="text-[13px] text-[#5b6271]">{day(applied!.at)}</span></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <section aria-labelledby="application-title" className={`min-w-0 lg:sticky lg:top-5 ${chosen ? "" : "max-lg:hidden"}`}>
            <button type="button" onClick={() => setChosen(null)} className="mb-3 flex min-h-11 cursor-pointer items-center gap-2 font-[600] text-brand-deep hover:underline lg:hidden"><Icon className="size-4"><path d="m15 6-6 6 6 6" /></Icon>All applications</button>
            <div className={`${CARD} p-5 sm:p-7`}>
              <div className="mb-5 flex items-start gap-4">
                <Logo job={row.job} />
                <div className="min-w-0 wrap-anywhere">
                  <h2 ref={heading} tabIndex={-1} id="application-title" className="text-[22px] leading-7 font-[650] tracking-[-0.01em] outline-none">{row.job.role}</h2>
                  <p className="text-[15px] text-[#5b6271]">{row.job.company}</p>
                </div>
              </div>
              <Tiles row={row} />
              <div className="mt-7 mb-5 flex flex-wrap items-center gap-3"><h3 className="text-lg leading-7 font-[650]">Application status</h3><Waiting /></div>
              <ol>
                <Step state="done" title="Applied for job" date={day(row.applied!.at)}><p className="wrap-anywhere text-[#5b6271]">With {row.applied!.resume}</p></Step>
                <Step state="now" title="Waiting for shortlist" date={`Since ${day(row.applied!.at)}`}>
                  <p className="mt-3 rounded-xl bg-[#f4f7fb] px-4 py-3">{sample ? "This is a sample job, so nothing was sent." : row.job.applyUrl ? "You applied on the company’s site. Watch your email for their reply." : "The result will show here once the company shares its shortlist."}</p>
                </Step>
                <Step state="next" title="Result" date="Not out yet" />
              </ol>
              <div className="mt-7 flex flex-wrap gap-2 border-t border-[#edeff3] pt-5">
                <button type="button" onClick={() => onOpen(row.job.id)} className="p-btn text-brand-deep">View job details</button>
                {!row.closed && <button type="button" onClick={() => { withdraw(row.job.id); setChosen(null); }} className="p-btn text-[#b3261e]">{row.job.applyUrl ? "I haven’t applied" : "Withdraw"}</button>}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

// Only the middle word shows on phones, so all three fit
const TABS = [["easy", "", "Easy Apply", ""], ["abroad", "", "International", " Openings"], ["mine", "Your ", "Applications", ""]] as const;

export function JobBoard({ jobs, sample }: { jobs: Job[]; sample: boolean }) {
  const now = useNow();
  const resume = useMainResume();
  const applied = useApplications();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("easy");
  const [openId, setOpenId] = useState<string | null>(null);

  const resumeName = resumeTitle(resume, useStudentName());
  const { draft } = resume;
  // A name and contact details alone say nothing about fit
  const ready = Object.entries(draft).some(([key, entries]) => !["basics", "links"].includes(key) && entries.some(isFilled));
  const matches = useMemo(() => new Map(jobs.map((job) => [job.id, matchJob(draft, jobText(job), job.stack)])), [jobs, draft]);

  const rows: Row[] = jobs.map((job) => {
    const left = Date.parse(job.closes) - now;
    const match = matches.get(job.id) ?? null;
    return { job, match, percent: ready && match ? Math.round((match.found.length / (match.found.length + match.missing.length)) * 100) : null, closed: left <= 0, left, applied: applied[job.id] };
  });
  const current = rows.find((r) => r.job.id === openId);
  const count = rows.filter((r) => r.applied).length;

  return (
    <>
      <div role="group" aria-label="Jobs to show" className="relative flex shrink-0 border-b border-[#e1e5ea] bg-white sm:px-4">
        {TABS.map(([key, before, label, after]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className="min-h-12 cursor-pointer border-b-[3px] border-transparent px-1 text-[15px] max-sm:flex-1 max-sm:text-[13px] font-[550] whitespace-nowrap text-[#5b6271] -outline-offset-3 hover:text-[#16191d] aria-pressed:border-brand aria-pressed:text-brand-deep sm:px-4">
            <span className="max-sm:sr-only">{before}</span>{label}<span className="max-sm:sr-only">{after}</span>{key === "mine" && now > 0 && count > 0 && <span className="ml-1.5 rounded-full bg-brand-soft px-1.5 sm:px-2 py-0.5 text-xs text-[#003c87]">{count}</span>}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-5 lg:min-h-fit">
        {sample && <p className="mb-4 rounded-lg bg-[#fff0cc] px-4 py-2 text-[#7a4100]">These are sample jobs from made-up companies, so you can try the page. Add real ones in src/content/jobs.ts.</p>}
        {now > 0 && (tab === "mine"
          ? <Applications rows={rows} sample={sample} onOpen={setOpenId} onBrowse={() => setTab("easy")} />
          : <Openings key={tab} title={tab === "abroad" ? "Take your work outside India" : "Find a role that fits your resume"} resumeName={resumeName} rows={rows.filter((r) => !!r.job.country === (tab === "abroad"))} ready={ready} onOpen={setOpenId} none={tab === "abroad" ? "No international openings right now" : "No openings right now"} />)}
      </div>
      {current && <Details key={current.job.id} row={current} resume={resume} ready={ready} sample={sample} onClose={() => setOpenId(null)} onTrack={tab === "mine" ? undefined : () => { setOpenId(null); setTab("mine"); }} />}
    </>
  );
}
