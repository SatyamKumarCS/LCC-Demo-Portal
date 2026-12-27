"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MonthField } from "@/components/resume-fields";
import { jobs, sampleJobs } from "@/content/jobs";
import { site } from "@/content/site";
import { allowed, keepDraft, KINDS, publish, questionsOf, ROLES, useCommunity, useMyName, type Post } from "@/lib/community";
import { linesOf } from "@/lib/rich";
import { setStudentName } from "@/lib/student";

const RichText = dynamic(() => import("@/components/rich-text").then((m) => m.RichText), { ssr: false, loading: () => <div className="h-[163px] rounded-lg border border-[#c6cedb] bg-white" /> });

const blank = (author: string): Post => ({ id: "", kind: "interview", title: "", rounds: [{ name: "", questions: "" }], body: "", author, as: "placed", at: 0 });
const BODY = {
  interview: ["Your tips", "How you prepared, and what you would do differently."],
  oa: ["Your tips", "Time limit, platform, and what helped."],
  review: ["Your review", "The work, the people, what was good and what could be better."],
  advice: ["Your advice", "What would you tell a student starting now?"],
  question: ["Details", "What do you already know, and what do you need help with?"],
};

function Choice({ legend, name, value, options, onPick }: { legend: string; name: string; value?: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-[550]">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className="relative flex min-h-9 cursor-pointer items-center rounded-full border border-[#c6cedb] bg-white px-3.5 font-[550] hover:border-brand has-checked:border-brand has-checked:bg-[#e5f1ff] has-checked:text-brand-deep has-focus-visible:outline-3 has-focus-visible:outline-amber pointer-coarse:min-h-11">
            <input type="radio" name={name} checked={value === v} onChange={() => onPick(v)} className="sr-only" />{label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Writes a new post, or edits one. A new post is kept as a draft until it goes up.
export function PostForm({ editing, onDone }: { editing?: Post; onDone: (id: string | null) => void }) {
  const known = useMyName();
  const { posts, draft } = useCommunity();
  const [edited, setEdited] = useState<Post | null>(editing ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const title = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  const post = edited ?? draft ?? blank(known);
  const set = (change: Partial<Post>) => {
    const next = { ...post, ...change };
    if (edited) setEdited(next); else keepDraft(next);
    setErrors({});
  };
  const { kind } = post;
  const about = kind !== "advice" && kind !== "question"; // needs a company
  const rounds = post.rounds.length ? post.rounds : [{ name: "", questions: "" }];
  const setRound = (i: number, change: Partial<Post["rounds"][number]>) => set({ rounds: rounds.map((r, n) => (n === i ? { ...r, ...change } : r)) });
  const companies = [...new Set([...(site.studentPreview && !jobs.length ? sampleJobs : jobs).map((j) => j.company), ...posts.flatMap((p) => p.company ?? [])])].sort();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong: Record<string, string> = {};
    const written = linesOf(post.body).length > 0;
    const asked = rounds.some((r) => questionsOf(r.questions).length);
    if (post.title.trim().length < 5) wrong.title = "Write a title of at least 5 letters.";
    if (about && !post.company?.trim()) wrong.company = "Add the company’s name.";
    if (kind === "review" && !post.rating) wrong.rating = "Pick a rating.";
    if ((kind === "interview" || kind === "oa") && !asked) wrong["round-0"] = "Add at least one question you were asked.";
    if ((kind === "review" || kind === "advice") && !written) wrong.body = "Write a few lines first.";
    if (!post.author.trim()) wrong.author = "Add your name. You can still hide it on the post.";
    setErrors(wrong);
    const first = Object.keys(wrong)[0];
    if (first) return void requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] textarea, [data-field="${first}"] [contenteditable]`)?.focus());

    // Keep only what this kind of post uses
    const clean = (v?: string) => v?.trim().replace(/\s+/g, " ") || undefined;
    const ready: Post = {
      id: post.id || crypto.randomUUID(), at: post.at || Date.now(), kind, title: clean(post.title)!, body: written ? post.body : "", author: clean(post.author)!, as: post.as, hidden: post.hidden,
      company: kind === "advice" ? undefined : clean(post.company),
      ...(about && { role: clean(post.role), month: post.month }),
      ...((kind === "interview" || kind === "oa") && { difficulty: post.difficulty }),
      ...(kind === "interview" && { result: post.result }),
      ...(kind === "review" && { rating: post.rating, pay: clean(post.pay) }),
      rounds: kind === "interview" ? rounds.filter((r) => r.name.trim() || r.questions.trim()) : kind === "oa" ? [{ name: "Online assessment", questions: rounds.map((r) => r.questions).join("\n") }] : [],
    };
    if (!known) setStudentName(ready.author);
    publish(ready);
    if (!editing) keepDraft(null);
    onDone(ready.id);
  };

  const field = (key: string, label: string, control: ReactNode, hint?: string) => (
    <div data-field={key} className="min-w-0">
      <label htmlFor={`post-${key}`} id={`post-${key}-label`} className="mb-1 block font-[550]">{label}</label>
      {control}
      {hint && <p id={`post-${key}-hint`} className="mt-1 text-[13px] leading-5 text-[#5b6271]">{hint}</p>}
      {errors[key] && <p id={`post-${key}-error`} className="mt-1 text-[#b3261e]">{errors[key]}</p>}
    </div>
  );
  const input = (key: "title" | "company" | "role" | "pay" | "author", placeholder = "", more = {}) => (
    <input id={`post-${key}`} value={post[key] ?? ""} maxLength={key === "title" ? 120 : 80} autoComplete="off" placeholder={placeholder} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `post-${key}-error` : undefined} onChange={(e) => set({ [key]: e.target.value })} className="p-field aria-invalid:border-[#b3261e]" {...more} />
  );
  const [bodyLabel, bodyHint] = BODY[kind];

  return (
    <form ref={form} onSubmit={submit} noValidate className="mx-auto grid w-full max-w-[820px] grid-cols-1 gap-6 rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_#e1e5ea] sm:p-8">
      <div>
        <h2 ref={title} tabIndex={-1} className="text-[26px] leading-8 font-[650] tracking-[-0.01em] outline-none">{editing ? "Edit your post" : "Create a post"}</h2>
        <p className="mt-1 text-[#5b6271]">Help the next batch prepare. Leave out interviewers’ names and anything you agreed to keep private.</p>
      </div>
      <Choice legend="I am a" name="as" value={post.as} options={(["placed", "teacher", "student"] as const).map((k) => [k, ROLES[k]])} onPick={(v) => { const as = v as Post["as"]; set({ as, kind: allowed(as).includes(kind) ? kind : allowed(as)[0] }); }} />
      <div>
        <Choice legend="What are you sharing?" name="kind" value={kind} options={KINDS.filter((k) => allowed(post.as).includes(k.key)).map((k) => [k.key, k.label])} onPick={(v) => set({ kind: v as Post["kind"] })} />
        {post.as === "student" && <p className="mt-1.5 text-[13px] leading-5 text-[#5b6271]">Interviews, reviews and advice come from placed students and teachers. You can ask anything.</p>}
      </div>
      {field("title", kind === "question" ? "Your question" : "Title", input("title", kind === "question" ? "What should I revise for the first round?" : "Company, role and what stood out"))}
      {kind !== "advice" && (
        <div className="grid gap-5 sm:grid-cols-2">
          {field("company", about ? "Company" : "Company (optional)", <>{input("company", "", { list: "post-companies" })}<datalist id="post-companies">{companies.map((c) => <option key={c} value={c} />)}</datalist></>)}
          {about && field("role", "Role (optional)", input("role", "Backend Intern"))}
          {about && field("month", kind === "review" ? "When you worked there (optional)" : "When it happened (optional)", <MonthField id="post-month" value={post.month ?? ""} onChange={(m) => set({ month: m })} />)}
          {kind === "review" && field("pay", "Stipend or pay (optional)", input("pay", "₹30,000 a month"))}
        </div>
      )}
      {kind === "review" && <div data-field="rating"><Choice legend="Rating out of 5" name="rating" value={String(post.rating ?? "")} options={["1", "2", "3", "4", "5"].map((n) => [n, n])} onPick={(v) => set({ rating: Number(v) })} />{errors.rating && <p className="mt-1 text-[#b3261e]">{errors.rating}</p>}</div>}
      {(kind === "interview" || kind === "oa") && <Choice legend="How hard was it? (optional)" name="difficulty" value={post.difficulty} options={["Easy", "Medium", "Hard"].map((d) => [d, d])} onPick={(v) => set({ difficulty: v })} />}
      {kind === "interview" && <Choice legend="Result (optional)" name="result" value={post.result} options={["Selected", "Not selected", "Waiting"].map((d) => [d, d])} onPick={(v) => set({ result: v })} />}

      {kind === "interview" && rounds.map((r, i) => (
        <fieldset key={i} className="grid gap-3 rounded-xl bg-[#f6f7f9] p-4">
          <legend className="sr-only">Round {i + 1}</legend>
          <div className="flex items-center justify-between"><p aria-hidden className="text-base font-[600]">Round {i + 1}</p>{rounds.length > 1 && <button type="button" aria-label={`Remove round ${i + 1}`} onClick={() => set({ rounds: rounds.filter((_, n) => n !== i) })} className="min-h-8 cursor-pointer font-[550] text-[#b3261e] pointer-coarse:min-h-11">Remove</button>}</div>
          {field(`name-${i}`, "Kind of round", <input id={`post-name-${i}`} value={r.name} maxLength={80} autoComplete="off" placeholder="Technical round" onChange={(e) => setRound(i, { name: e.target.value })} className="p-field" />)}
          {field(`round-${i}`, "Questions asked", <textarea id={`post-round-${i}`} rows={4} maxLength={4000} value={r.questions} aria-invalid={!!errors[`round-${i}`]} aria-describedby={`post-round-${i}-hint`} onChange={(e) => setRound(i, { questions: e.target.value })} className="p-field resize-y aria-invalid:border-[#b3261e]" />, "Write one question on each line.")}
        </fieldset>
      ))}
      {kind === "interview" && rounds.length < 10 && <button type="button" onClick={() => set({ rounds: [...rounds, { name: "", questions: "" }] })} className="p-btn justify-self-start text-brand-deep">Add another round</button>}
      {kind === "oa" && field("round-0", "Questions asked", <textarea id="post-round-0" rows={5} maxLength={4000} value={rounds[0].questions} aria-invalid={!!errors["round-0"]} aria-describedby="post-round-0-hint" onChange={(e) => setRound(0, { questions: e.target.value })} className="p-field resize-y aria-invalid:border-[#b3261e]" />, "Write one question on each line.")}

      <div data-field="body">
        <p className="mb-1 font-[550]">{bodyLabel}{kind !== "review" && kind !== "advice" && " (optional)"}</p>
        <RichText key={kind} id="post-body" label={bodyLabel} value={post.body} placeholder={bodyHint} onChange={(body) => set({ body })} />
        {errors.body && <p className="mt-1 text-[#b3261e]">{errors.body}</p>}
      </div>
      <div className="grid gap-2">
        {field("author", "Your name", input("author", "", { autoComplete: "name" }))}
        <label className="flex min-h-8 cursor-pointer items-center gap-2 justify-self-start pointer-coarse:min-h-11"><input type="checkbox" checked={!!post.hidden} onChange={(e) => set({ hidden: e.target.checked })} className="size-4 accent-brand" />Hide my name on this post</label>
      </div>
      <p role="alert" className={Object.keys(errors).length ? "rounded-lg bg-[#fdeeed] px-4 py-2 text-[#b3261e]" : "sr-only"}>{Object.keys(errors).length > 0 && `Not posted yet. ${Object.values(errors)[0]}`}</p>
      <div className="flex flex-wrap items-center gap-3 border-t border-[#e1e5ea] pt-5">
        <button type="submit" className="p-btn p-btn-main">{editing ? "Save changes" : "Post"}</button>
        <button type="button" onClick={() => onDone(null)} className="p-btn">{editing ? "Cancel" : "Finish later"}</button>
        {!editing && draft && <button type="button" onClick={() => { keepDraft(null); onDone(null); }} className="p-btn border-0 text-[#b3261e]">Discard</button>}
      </div>
    </form>
  );
}
