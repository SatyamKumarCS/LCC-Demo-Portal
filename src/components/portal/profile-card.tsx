"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { saveProfile } from "@/app/students/portal";
import { MilestoneTowers } from "@/components/portal/milestone-towers";
import { campuses } from "@/content/site";
import { batchName, sessionStart, yearName, yearOf } from "@/lib/academic-year";
import { change } from "@/lib/portal";
import { isComplete, type Portal } from "@/lib/portal-types";
import { initialsOf, nameFrom, setStudentName, useFullName } from "@/lib/student";
import { cleanEmail, readEmail } from "@/lib/university-email";

function EditProfile({ student, name: savedName, now, close }: { student: Portal["student"]; name: string; now: number; close: () => void }) {
  const [email, setEmail] = useState(student.email ?? "");
  const [name, setName] = useState(savedName);
  const [batch, setBatch] = useState(student.batch);
  const [college, setCollege] = useState(student.college);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const latest = sessionStart(now);
  // A university email fills in the rest, once it is complete enough to name the college
  const typeEmail = (typed: string) => {
    const next = cleanEmail(typed);
    setEmail(next);
    const found = readEmail(next, now);
    if (!found.college) return;
    setName(nameFrom(next));
    setCollege(found.college);
    if (found.batch) setBatch(found.batch);
  };
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    start(async () => {
      const wrong = await change(() => saveProfile({ batch, college, email: email || undefined }));
      if (wrong) return setError(wrong);
      setStudentName(name.trim().replace(/\s+/g, " "));
      close();
    });
  };
  return (
    <form onSubmit={save} className="grid gap-4">
      <h2 id="profile-title" className="text-xl leading-7 font-semibold">Edit your profile</h2>
      <label className="grid gap-1.5 font-[550]">University email<input type="email" value={email} onChange={(e) => typeEmail(e.target.value)} autoComplete="email" maxLength={254} placeholder="name.surname2024@college.edu.in" className="p-field" /></label>
      <p className="-mt-2 text-slate">Your name, batch and college fill in from it. Change anything that isn’t right.</p>
      <label className="grid gap-1.5 font-[550]">Name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} required className="p-field" /></label>
      <label className="grid gap-1.5 font-[550]">Batch
        <select value={batch} onChange={(e) => setBatch(Number(e.target.value))} className="p-field">
          {[0, 1, 2, 3].map((n) => <option key={n} value={latest - n}>{batchName(latest - n)}</option>)}
        </select>
      </label>
      <p className="-mt-2 text-slate">{yearName(yearOf(batch, now))}. Your contests, events and year guide follow this.</p>
      <label className="grid gap-1.5 font-[550]">College
        <select value={college} onChange={(e) => setCollege(e.target.value)} className="p-field">{campuses.map(([campus, city]) => <option key={campus} value={campus}>{campus}, {city}</option>)}</select>
      </label>
      <p role="alert" className={error ? "text-bad" : ""}>{error}</p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="p-btn p-btn-main disabled:cursor-wait disabled:opacity-70">{busy ? "Saving…" : "Save profile"}</button>
        <button type="button" onClick={close} className="p-btn">Cancel</button>
      </div>
    </form>
  );
}

// Who the student is, and where they stand in each of the five domains
export function ProfileCard({ portal, now }: { portal: Portal; now: number }) {
  const { student, domains } = portal;
  const name = useFullName();
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(0); // a new number each time, so the form starts fresh
  const complete = domains.flatMap((d) => d.milestones).filter(isComplete).length;
  const facts = [["Batch", batchName(student.batch).replace("Batch ", "")], ["College", student.college], ["Academic year", yearName(student.year)]];

  const unsure = student.unsure ?? [];
  const edit = () => { setEditing(editing + 1); dialog.current?.showModal(); };

  return (
    <section aria-labelledby="profile" className="@container overflow-hidden rounded-[28px] bg-brand-deep p-5 text-white sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 @xl:gap-x-5 @xl:gap-y-1.5">
        <span aria-hidden className="tile-arch grid h-16 w-14 place-items-center bg-amber pt-2 text-xl font-semibold text-ink @xl:row-span-2 @xl:h-[72px] @xl:w-[64px] @xl:text-2xl">{initialsOf(name) || "?"}</span>
        <h2 id="profile" className="text-[clamp(1.7rem,2.6vw,2.25rem)] leading-none wrap-anywhere">{name || "Add your name"}</h2>
        <button type="button" onClick={edit} className="p-btn border-transparent text-ink @max-xl:px-4"><span>Edit<span className="@max-xl:sr-only"> profile</span></span></button>
        <dl className="col-span-full row-start-2 flex flex-wrap gap-x-6 gap-y-1.5 text-[15px] leading-5 @xl:col-start-2">
          {facts.map(([term, value]) => <div key={term}><dt className="text-[13px] leading-[18px] text-brand-mist">{term}</dt><dd className="font-semibold">{value}</dd></div>)}
        </dl>
      </div>
      {unsure.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-3 rounded-2xl bg-white px-4 py-1.5 text-ink">
          <span className="min-w-[200px] flex-1 leading-5">{student.email ? `Your email doesn’t say your ${unsure.join(" or ")}, so this is an example.` : "Add your university email to fill in your real batch and college."}</span>
          <button type="button" onClick={edit} className="min-h-10 cursor-pointer font-semibold text-brand-deep underline-offset-4 hover:underline pointer-coarse:min-h-11">{student.email ? `Set your ${unsure.join(" and ")}` : "Add email"}</button>
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/25 pt-2.5">
        <h3 className="text-lg leading-6 font-semibold">Milestones</h3>
        <Link href="/students/milestones" scroll={false} className="inline-flex min-h-9 shrink-0 items-center text-sm font-semibold underline-offset-4 hover:underline pointer-coarse:min-h-11">{complete} of {domains.reduce((n, d) => n + d.milestones.length, 0)} complete</Link>
      </div>
      <MilestoneTowers domains={domains} />

      <dialog ref={dialog} aria-labelledby="profile-title" className="m-auto w-[min(92vw,440px)] rounded-[20px] p-6 text-ink backdrop:bg-navy/60">
        {editing > 0 && <EditProfile key={editing} student={student} name={name} now={now} close={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}
