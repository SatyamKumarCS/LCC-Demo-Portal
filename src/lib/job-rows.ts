import { useMemo } from "react";
import type { Job } from "@/content/jobs";
import { useApplications, type Application } from "@/lib/applications";
import { matchJob, type Report } from "@/lib/ats";
import { useNow } from "@/lib/now";
import { isFilled, useMainResume } from "@/lib/resume-draft";

export type JobRow = { job: Job; match: Report["job"]; percent: number | null; closed: boolean; left: number; applied?: Application };

export const DAY = 86_400_000;
export const jobText = (job: Job) => [job.role, job.about, ...job.work, ...job.looksFor, `Skills: ${job.stack.join(", ")}`].join("\n");

// "3 days left"
export function timeLeft({ closed, left }: JobRow) {
  if (closed) return "Closed";
  const hours = Math.floor(left / 3_600_000), days = Math.floor(hours / 24);
  const [n, unit] = days ? [days, "day"] : [Math.max(hours, 1), "hour"];
  return `${n} ${unit}${n === 1 ? "" : "s"} left`;
}

// Every job with how well the student's default resume fits it, and whether they applied.
// `ready` is false until the resume says enough to compare.
export function useJobRows(jobs: Job[]) {
  const now = useNow();
  const { draft } = useMainResume();
  const applied = useApplications();
  // A name and contact details alone say nothing about fit
  const ready = Object.entries(draft).some(([key, entries]) => !["basics", "links"].includes(key) && entries.some(isFilled));
  const matches = useMemo(() => new Map(jobs.map((job) => [job.id, matchJob(draft, jobText(job), job.stack)])), [jobs, draft]);
  const rows: JobRow[] = jobs.map((job) => {
    const left = Date.parse(job.closes) - now;
    const match = matches.get(job.id) ?? null;
    return { job, match, percent: ready && match ? Math.round((match.found.length / (match.found.length + match.missing.length)) * 100) : null, closed: left <= 0, left, applied: applied[job.id] };
  });
  return { rows, ready, now };
}
