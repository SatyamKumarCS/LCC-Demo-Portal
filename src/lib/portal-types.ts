export type Profile = {
  batch: number;
  college: string;
  email?: string; // the one they logged in with
  unsure?: ("batch" | "college")[]; // not in their email, so a guess until they check it
};
export type Milestone = {
  code: string; // "M1"
  title: string;
  covers: string[];
  done: number; // tasks finished, out of `of`
  of: number;
  completedOn?: string; // "2026-10-31". A milestone counts as complete only with this.
};
export type Domain = { key: string; name: string; short: string; milestones: Milestone[] };
export type Activity = {
  id: string; // never reuse one: registrations are saved under it
  kind: "contest" | "placement" | "event";
  title: string;
  about: string;
  where: string;
  starts: string; // India time, such as "2027-01-04T10:00+05:30"
  ends: string;
  registerBy: string;
  years: number[]; // the academic years it is for
  domain?: string; // for a milestone contest
  milestone?: string;
};
export type MyActivity = Activity & { registeredAt?: number };
export type Portal = { student: Profile & { year: number }; domains: Domain[]; activities: MyActivity[]; sample: boolean };
export type PortalResult = { portal: Portal } | { error: string };

export const isComplete = (m: Milestone) => !!m.completedOn;
// The one a student is on: the first that isn't complete
export const currentOf = (d: Domain) => d.milestones.find((m) => !isComplete(m));
// Share of all the domain's tasks that are finished
export const shareOf = (d: Domain) => Math.round((d.milestones.reduce((n, m) => n + m.done, 0) / d.milestones.reduce((n, m) => n + m.of, 0)) * 100);
export const isOpen = (a: Activity, now: number) => now < Date.parse(a.registerBy);
