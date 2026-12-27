"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { sendSupport, type SupportState } from "@/app/students/support";
import { concernTopics } from "@/content/support";
import { useMyName } from "@/lib/community";
import { personal, useDraft } from "@/lib/resume-draft";

const initial: SupportState = { status: "idle" };

export function SupportForm({ kind }: { kind: "concern" | "help" }) {
  const [round, setRound] = useState(0); // a new key starts a fresh form
  return <Fields key={round} kind={kind} onAgain={() => setRound(round + 1)} />;
}

function Fields({ kind, onAgain }: { kind: "concern" | "help"; onAgain: () => void }) {
  const concern = kind === "concern";
  const [state, action, pending] = useActionState(sendSupport, initial);
  const [unnamed, setUnnamed] = useState(false);
  const knownName = useMyName();
  const knownEmail = personal(useDraft(), "").email ?? "";
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  // After a try, go to the first field to fix, or to the thank-you
  useEffect(() => {
    if (state.status === "sent") done.current?.focus();
    const first = Object.keys(state.errors ?? {})[0];
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const card = "rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_#e1e5ea] sm:p-7";
  if (state.status === "sent") {
    return (
      <div className={card}>
        <h2 ref={done} tabIndex={-1} className="text-xl leading-7 font-[650] outline-none">{concern ? "Your concern was sent" : "Your question was sent"}</h2>
        <p className="mt-1.5 text-[15px] leading-6 text-[#434a57]">{concern && unnamed ? "It went without your name, so nobody can reply to you. Share another one if there is more to add." : "The placement team can reply to the email you gave."}</p>
        <button type="button" onClick={onAgain} className="p-btn mt-5">{concern ? "Share another concern" : "Ask another question"}</button>
      </div>
    );
  }

  const error = (key: "topic" | "text" | "name" | "email") => state.errors?.[key] && <p id={`${key}-error`} className="mt-1 text-[#b3261e]">{state.errors[key]}</p>;
  const mark = (key: "text" | "name" | "email") => ({ id: `support-${key}`, name: key, "aria-invalid": !!state.errors?.[key], "aria-describedby": state.errors?.[key] ? `${key}-error` : undefined });
  const field = "p-field aria-invalid:border-[#b3261e]";

  return (
    // Submitting through a transition keeps what was typed if there is an error
    <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className={`${card} grid grid-cols-1 gap-6`}>
      <input type="hidden" name="kind" value={kind} />
      {concern && (
        <fieldset className="min-w-0">
          <legend className="mb-2 font-[600]">What is this about?</legend>
          <div className="flex flex-wrap gap-2">
            {concernTopics.map((topic) => (
              <label key={topic} className="relative flex min-h-10 cursor-pointer items-center rounded-full border border-[#c6cedb] px-4 font-[550] transition-colors hover:border-[#1c6b4a] has-checked:border-[#1c6b4a] has-checked:bg-[#e0f9ec] has-checked:text-[#1c6b4a] has-focus-visible:outline-3 has-focus-visible:outline-amber pointer-coarse:min-h-11">
                <input type="radio" name="topic" value={topic} className="sr-only" />{topic}
              </label>
            ))}
          </div>
          {error("topic")}
        </fieldset>
      )}
      <div>
        <label htmlFor="support-text" className="mb-1.5 block font-[600]">{concern ? "What happened?" : "What do you need help with?"}</label>
        <textarea {...mark("text")} rows={concern ? 7 : 5} maxLength={5000} placeholder={concern ? "When and where it happened, and who was involved. Share only what you’re comfortable with." : "What you were trying to do, and what happened instead."} className={`${field} resize-y`} />
        {error("text")}
      </div>
      {concern && (
        <div>
          <label htmlFor="support-company" className="mb-1.5 block font-[600]">Company <span className="font-[450] text-[#5b6271]">(optional)</span></label>
          <input id="support-company" name="company" maxLength={120} autoComplete="off" className="p-field" />
        </div>
      )}
      {concern && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#f4f7fb] p-4">
          <input type="checkbox" name="unnamed" checked={unnamed} onChange={(e) => setUnnamed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#1c6b4a]" />
          <span><span className="block leading-6 font-[600]">Send without my name</span><span className="block leading-5 text-[#5b6271]">We leave out your name and email, so nobody can reply to you.</span></span>
        </label>
      )}
      {!unnamed && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="support-name" className="mb-1.5 block font-[600]">Your name</label><input key={knownName} {...mark("name")} defaultValue={knownName} maxLength={100} autoComplete="name" className={field} />{error("name")}</div>
          <div><label htmlFor="support-email" className="mb-1.5 block font-[600]">Your email</label><input key={knownEmail} {...mark("email")} type="email" defaultValue={knownEmail} maxLength={200} autoComplete="email" className={field} />{error("email")}</div>
        </div>
      )}
      <div>
        <p role="alert" className={state.message ? "mb-4 rounded-xl bg-[#fdeeed] px-4 py-2.5 text-[#b3261e]" : ""}>{!pending && state.message}</p>
        <button disabled={pending} className={`min-h-12 cursor-pointer rounded-xl px-6 text-[15px] font-[600] text-white transition-colors disabled:cursor-wait disabled:opacity-60 ${concern ? "bg-[#1c6b4a] hover:bg-[#124c34]" : "bg-brand-deep hover:bg-navy"}`}>{pending ? "Sending…" : concern ? "Send concern" : "Send question"}</button>
      </div>
    </form>
  );
}
