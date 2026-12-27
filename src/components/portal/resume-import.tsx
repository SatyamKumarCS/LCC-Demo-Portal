"use client";

import { useState, useTransition, type FormEvent } from "react";
import { importResume } from "@/app/students/import";
import { RoleLoader } from "@/components/ui/role-loader";
import { mergeDraft, problems, SECTIONS, useResumes, type Draft } from "@/lib/resume-draft";

// Says what came in, and how many cards still need a look
function summary(draft: Draft) {
  const filled = SECTIONS.filter((s) => draft[s.key]?.length);
  const unfinished = filled.flatMap((s) => (s.card ? draft[s.key].filter((e) => problems(s, e)) : [])).length;
  return `${filled.length} sections filled in. ${unfinished ? `${unfinished} ${unfinished === 1 ? "card needs" : "cards need"} a detail the portal link doesn’t include, marked “Missing”.` : "Check them before you download."}`;
}

export function ResumeImport() {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ text: string; after: Draft; undo: () => void } | null>(null);
  const { id, draft } = useResumes().current;
  const [busy, start] = useTransition();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setDone(null);
    start(async () => {
      const result = await importResume(link).catch(() => ({ error: "We couldn’t connect. Check your internet and try again." }));
      if ("error" in result) return setError(result.error);
      setDone({ text: summary(result.draft), ...mergeDraft(id, result.draft) });
      setLink("");
    });
  };

  return (
    <form onSubmit={submit} noValidate className="rounded-xl bg-brand-mist p-4">
      <label htmlFor="portal-link" className="block text-base leading-6 font-[550]">Bring in your Newton portal resume</label>
      <p id="portal-link-hint" className="mt-0.5 mb-3 text-slate">On the portal, open your resume and press Copy link. Paste it here and we’ll fill in the sections for you.</p>
      <div className="flex flex-wrap gap-2">
        <input
          id="portal-link" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="my.newtonschool.co/template/user/…" value={link}
          onChange={(e) => { setLink(e.target.value); setError(""); }}
          aria-describedby="portal-link-hint portal-link-error" aria-invalid={!!error} className="p-field w-auto min-w-[200px] flex-1 aria-invalid:border-bad"
        />
        <button type="submit" disabled={busy} className="p-btn p-btn-main disabled:cursor-wait disabled:opacity-70">Build my resume</button>
      </div>
      <p id="portal-link-error" role="alert" className={error ? "mt-2 text-bad" : ""}>{error}</p>
      {busy && <div className="pt-6 pb-2"><RoleLoader label="Reading your resume" /></div>}
      <div role="status">
        {done && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-lg bg-white px-3 py-1.5">
            <span className="min-w-0 flex-1">{done.text}</span>
            {/* Gone once the student edits something, so it can’t wipe newer work */}
            {done.after === draft && <button type="button" onClick={() => { done.undo(); setDone(null); }} className="min-h-9 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Undo</button>}
          </p>
        )}
      </div>
    </form>
  );
}
