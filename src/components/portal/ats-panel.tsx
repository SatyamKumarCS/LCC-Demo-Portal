"use client";

import { useState, useTransition } from "react";
import { suggestImprovements, type Suggestions } from "@/app/students/suggest";
import { checkResume, type Check, type Report } from "@/lib/ats";
import { isFilled, personal, SECTIONS, setEntries, setJob, span, useResumes, years, type Draft } from "@/lib/resume-draft";
import { linesOf, replaceLine } from "@/lib/rich";
import { useStudentName } from "@/lib/student";

export function useReport(): Report {
  const { draft, job } = useResumes().current;
  return checkResume(draft, personal(draft, useStudentName()), job);
}
export const verdict = (score: number) => (score >= 80 ? "Strong" : score >= 60 ? "Good start" : "Needs work");
const tone = (score: number) => (score >= 80 ? "text-[#007a51]" : score >= 60 ? "text-[#9a5200]" : "text-[#b3261e]");

export function ScoreRing({ score, className = "size-24" }: { score: number; className?: string }) {
  return (
    <div role="img" aria-label={`ATS score ${score} out of 100`} className={`relative grid shrink-0 place-items-center ${className} ${tone(score)}`}>
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="9">
        <circle cx="50" cy="50" r="44" stroke="#e1e5ea" />
        <circle cx="50" cy="50" r="44" stroke="currentColor" strokeLinecap="round" pathLength="100" strokeDasharray={`${score} 100`} className="transition-[stroke-dasharray] duration-500 motion-reduce:transition-none" />
      </svg>
      <span aria-hidden className="text-[28px] leading-none font-[600] text-[#16191d] tabular-nums">{score}</span>
    </div>
  );
}

const band = "mx-auto max-w-[784px] px-5 py-7 sm:px-8 [&+section]:border-t [&+section]:border-[#e1e5ea]";
const heading = "text-lg leading-7 font-[600]";

// A half circle of marks that fill up to the score
const MARKS = 45;
function Dial({ score }: { score: number }) {
  return (
    <div role="img" aria-label={`ATS score ${score} out of 100`} className="relative mx-auto w-[232px] shrink-0">
      <svg aria-hidden viewBox="0 0 232 124" className="block w-full" strokeWidth="3.5" strokeLinecap="round">
        {Array.from({ length: MARKS }, (_, i) => {
          const at = i / (MARKS - 1);
          const [x, y] = [-Math.cos(at * Math.PI), -Math.sin(at * Math.PI)];
          const filled = score > 0 && at * 100 <= score;
          const point = (r: number) => [(116 + x * r).toFixed(2), (118 + y * r).toFixed(2)];
          const [[x1, y1], [x2, y2]] = [point(filled ? 90 : 94), point(112)];
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} style={{ transitionDelay: `${i * 8}ms` }} className={`transition-[stroke] duration-300 motion-reduce:transition-none ${filled ? "stroke-brand" : "stroke-[#c5d8f0]"}`} />;
        })}
      </svg>
      <p aria-hidden className="absolute inset-x-0 bottom-0 text-center leading-none">
        <span className="text-[60px] font-[650] tracking-[-2px] tabular-nums">{score}</span>
        <span className="mt-1 block text-xs text-[#5b6271]">out of 100</span>
      </p>
    </div>
  );
}

// Every line Claude may rewrite. Lines with links are left out, since a rewrite would lose the link.
const RICH = SECTIONS.flatMap((s) => s.fields.filter((f) => f.kind === "rich").map((f) => ({ section: s, field: f.key })));
const editable = (draft: Draft) => RICH.flatMap(({ section, field }) => (draft[section.key] ?? []).flatMap((entry, n) =>
  linesOf(entry[field]).filter((l) => !l.linked).map((l) => ({
    id: `${section.key}/${n}/${field}/${l.at}`, text: l.starred, key: section.key, n, field, at: l.at,
    where: [section.title, section.card?.(entry).title].filter(Boolean).join(" · "),
  }))));

// The resume as text, without personal details and links
const asText = (draft: Draft) => SECTIONS.filter((s) => !["basics", "links"].includes(s.key)).flatMap((s) => {
  const entries = (draft[s.key] ?? []).filter(isFilled);
  if (!entries.length) return [];
  return [`## ${s.title}`, ...entries.flatMap((e) => [
    [...s.fields.filter((f) => !["rich", "month", "check"].includes(f.kind ?? "") && f.type !== "url").map((f) => e[f.key]?.trim()), s.key === "education" ? years(e) : span(e)].filter(Boolean).join(" | "),
    ...s.fields.filter((f) => f.kind === "rich").flatMap((f) => linesOf(e[f.key]).map((l) => `- ${l.text}`)),
  ])];
}).filter(Boolean).join("\n");

const Bold = ({ text }: { text: string }) => text.split(/\*\*(.+?)\*\*/).map((t, i) => (i % 2 ? <strong key={i} className="font-[650]">{t}</strong> : t));

function Helper({ report }: { report: Report }) {
  const { draft, job = "", locked } = useResumes().current;
  const [answer, setAnswer] = useState<(Suggestions & { before: Record<string, string> }) | null>(null);
  const [closed, setClosed] = useState<Record<string, "used" | "skipped">>({});
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const lines = editable(draft);
  const used = Object.values(closed).filter((c) => c === "used").length;

  const ask = () => {
    setError("");
    start(async () => {
      const weak = report.groups.flatMap((g) => g.checks.filter((c) => c.got < c.of).map((c) => c.fix ?? c.text));
      const result = await suggestImprovements({ resume: asText(draft), lines: lines.slice(0, 60).map(({ id, text }) => ({ id, text })), job: job.trim(), weak })
        .catch(() => ({ error: "We couldn’t connect. Check your internet and try again." }));
      if ("error" in result) return setError(result.error);
      setClosed({});
      setAnswer({ ...result, before: Object.fromEntries(lines.map((l) => [l.id, l.text])) });
    });
  };
  const use = (line: (typeof lines)[number], text: string) => {
    setEntries(line.key, draft[line.key].map((e, i) => (i === line.n ? { ...e, [line.field]: replaceLine(e[line.field], line.at, text) } : e)));
    setClosed((c) => ({ ...c, [line.id]: "used" }));
  };

  const open = (answer?.rewrites ?? []).filter((r) => !closed[r.id]);
  return (
    <section aria-labelledby="ai-title" className={band}>
      <h2 id="ai-title" className={heading}>Let Claude help you reword it</h2>
      <p className="mt-1 max-w-[60ch] text-[#5b6271]">Claude rewrites your weaker points and says what else would help. It’s told not to invent anything, but read each one before you use it.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={ask} disabled={busy || !!locked || !lines.length} className={`p-btn disabled:cursor-not-allowed disabled:opacity-60 ${answer ? "" : "p-btn-main"}`}>{busy ? "Reading your resume…" : answer ? "Get new suggestions" : "Get suggestions"}</button>
        <p className="min-w-[200px] flex-1 text-xs leading-[18px] text-[#5b6271]">
          {locked ? "Unlock the resume to improve it." : lines.length ? "Sends your resume text to Anthropic, who make Claude. Your name, contact details and links are left out unless you’ve typed them into a section." : "Write a summary, some work or a project first."}
        </p>
      </div>
      <p role="alert" className={error ? "mt-3 rounded-lg bg-[#fdeeed] px-3 py-2 text-[#b3261e]" : ""}>{error}</p>
      <p role="status" className={answer && !busy ? "mt-4 font-[550]" : "sr-only"}>
        {busy ? "Reading your resume" : answer && (open.length ? `${open.length} ${open.length === 1 ? "rewrite" : "rewrites"} to look at` : used ? "Done. Your score is up to date." : answer.rewrites.length ? "No rewrites left." : "Your points already read well.")}
      </p>
      {answer && !busy && (
        <>
          <ul className="mt-2 grid grid-cols-1 gap-3">
            {open.map((r) => {
              const line = lines.find((l) => l.id === r.id);
              const same = !locked && line?.text === answer.before[r.id];
              return (
                <li key={r.id} className="overflow-hidden rounded-xl border border-[#d5e3f5]">
                  <div className="bg-[#f6f7f9] px-4 py-3">
                  <p className="text-xs leading-[18px] font-semibold text-[#5b6271]">{line?.where}</p>
                  <p className="mt-1 wrap-anywhere text-[#5b6271]"><span className="sr-only">Now: </span><del className="decoration-[#5b6271]/50"><Bold text={answer.before[r.id]} /></del></p>
                  </div>
                  <div className="px-4 py-3">
                  <p className="text-base leading-6 wrap-anywhere"><span className="sr-only">Suggested: </span><Bold text={r.text} /></p>
                  <p className="mt-1.5 text-xs leading-[18px] text-[#5b6271]">{r.why}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {same ? <button type="button" onClick={() => use(line!, r.text)} className="p-btn p-btn-main">Use this</button> : <p className="text-xs text-[#9a5200]">{locked ? "Unlock the resume to use this." : "You’ve changed this point since."}</p>}
                    <button type="button" onClick={() => setClosed((c) => ({ ...c, [r.id]: "skipped" }))} className="p-btn">Skip</button>
                  </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {answer.tips.length > 0 && (
            <>
              <h3 className="mt-4 font-[550]">What else would help</h3>
              <ul className="mt-1 grid list-disc gap-1.5 pl-5 text-[#434a57]">{answer.tips.map((t, i) => <li key={i} className="wrap-anywhere">{t}</li>)}</ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

const LEVELS = [60, 80, 100];

export function AtsPanel({ onFix }: { onFix: (section: string) => void }) {
  const { id, job = "", locked } = useResumes().current;
  const [all, setAll] = useState(false);
  const report = useReport();
  const { score } = report;

  const checks = report.groups.flatMap((g) => g.checks);
  const good = checks.filter((c) => c.got === c.of);
  // Checks make up 60 of the 100 points once a job is being matched
  const worth = (c: Check) => Math.max(1, Math.round((c.of - c.got) * (report.job ? 0.6 : 1)));
  const todo = checks.filter((c) => c.got < c.of).sort((a, b) => b.of - b.got - (a.of - a.got));
  const next = LEVELS.find((l) => l > score);
  const title = score === 100 ? "Nothing left to fix" : score >= 80 ? "Strong resume" : `${next! - score} ${next! - score === 1 ? "point" : "points"} to “${verdict(next!)}”`;
  const matched = report.job && { ...report.job, of: report.job.found.length + report.job.missing.length };
  const chip = "rounded-full px-3 py-1 text-[13px] leading-5 font-[550]";

  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto bg-white">
      <section aria-labelledby="ats-title" className="border-b border-[#d5e3f5] bg-brand-mist px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-[720px] flex-wrap items-center gap-x-10 gap-y-6">
          <Dial score={score} />
          <div className="min-w-[230px] flex-1">
            <h2 id="ats-title" className="text-2xl leading-8 font-[600] tracking-[-.3px]"><span className="sr-only">ATS score: </span>{title}</h2>
            <dl className="mt-4 grid gap-3">
              {[...report.groups.map((g) => ({ title: g.title, got: g.checks.reduce((n, c) => n + c.got, 0), of: g.checks.reduce((n, c) => n + c.of, 0) })), ...(matched ? [{ title: "Match with the job", got: matched.found.length, of: matched.of }] : [])].map((g) => (
                <div key={g.title} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5">
                  <dt>{g.title}</dt>
                  <dd className="text-[#5b6271]">{g.got}/{g.of}</dd>
                  <dd aria-hidden className="col-span-2 h-1.5 overflow-hidden rounded-full bg-[#cfe1f7]"><span style={{ width: `${(g.got / g.of) * 100}%` }} className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${g.got === g.of ? "bg-[#12a873]" : "bg-brand"}`} /></dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="w-full text-xs leading-[18px] text-[#5b6271]">This is LCC’s estimate of how well screening software reads your resume. Every company’s software is different, so use it as a guide.</p>
        </div>
      </section>

      {todo.length > 0 && (
        <section aria-labelledby="checks-title" className={band}>
          <h2 id="checks-title" className={heading}>What to fix first</h2>
          <ul className="mt-3 divide-y divide-[#e1e5ea]">
            {(all ? todo : todo.slice(0, 4)).map((c) => (
              <li key={c.fix! + c.text} className="flex items-start gap-3.5 py-3.5">
                <span className="mt-px min-w-11 shrink-0 rounded-md bg-[#fff0cc] px-1.5 text-center leading-6 font-[600] text-[#7a4100]">+{worth(c)}<span className="sr-only"> points</span></span>
                <div className="min-w-0 flex-1">
                  <p className="leading-6 font-[550]">{c.text}</p>
                  <p className="text-[#5b6271]">{c.fix}</p>
                  {c.examples?.map((e, n) => <p key={n} className="mt-1.5 truncate rounded-md bg-[#f6f7f9] px-2.5 py-1 text-[13px] leading-5 text-[#5b6271]" title={e}>“{e}”</p>)}
                </div>
                {!locked && <button type="button" aria-label={`Fix: ${c.text}`} onClick={() => onFix(c.section!)} className="p-btn min-h-9 shrink-0 py-1 text-brand-deep pointer-coarse:min-h-11">Fix</button>}
              </li>
            ))}
          </ul>
          {todo.length > 4 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 min-h-9 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">{all ? "Show fewer" : `Show ${todo.length - 4} more`}</button>}
        </section>
      )}

      <Helper key={id} report={report} />

      <section aria-labelledby="job-title" className={band}>
        <h2 id="job-title" className={heading}><label htmlFor="job-text">Applying somewhere? Check the match</label></h2>
        <p id="job-hint" className="mt-1 mb-3 max-w-[60ch] text-[#5b6271]">Paste the job description to see which of its skills are missing from your resume.</p>
        <textarea id="job-text" aria-describedby="job-hint" rows={4} maxLength={8000} value={job} onChange={(e) => setJob(id, e.target.value)} className="p-field resize-y" />
        <div role="status">
          {matched ? (
            <div className="mt-4 grid gap-4">
              <p className="text-base leading-6 font-[550]">Your resume shows {matched.found.length} of the {matched.of} skills we found</p>
              {matched.missing.length > 0 && <div><p className="mb-2 text-[#5b6271]">Missing. Add the ones you’ve really used.</p><ul className="flex flex-wrap gap-2">{matched.missing.map((s) => <li key={s} className={`${chip} border border-dashed border-[#c98a1b] text-[#7a4100]`}>{s}</li>)}</ul></div>}
              {matched.found.length > 0 && <div><p className="mb-2 text-[#5b6271]">On your resume</p><ul className="flex flex-wrap gap-2">{matched.found.map((s) => <li key={s} className={`${chip} bg-[#d9fced] text-[#00613f]`}>{s}</li>)}</ul></div>}
            </div>
          ) : job.trim().length > 40 && <p className="mt-3 text-[#5b6271]">We couldn’t spot any skills we know in that text, so it isn’t counted.</p>}
        </div>
      </section>

      {good.length > 0 && (
        <section aria-labelledby="good-title" className={`${band} pb-10`}>
          <h2 id="good-title" className={heading}>Already good</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {good.map((c) => (
              <li key={c.text} className="flex items-start gap-2.5">
                <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-[#007a51]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{c.text}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
