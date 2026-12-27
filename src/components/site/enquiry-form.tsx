"use client";

import { startTransition, useActionState } from "react";
import { sendEnquiry, type EnquiryState } from "@/app/actions";
import { formats } from "@/content/site";

const initial: EnquiryState = { status: "idle" };
const fields = [
  { id: "company", label: "Company", type: "text", auto: "organization" },
  { id: "name", label: "Your name", type: "text", auto: "name" },
  { id: "email", label: "Work email", type: "email", auto: "email" },
] as const;

export function EnquiryForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial);

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-ink sm:p-10">
        <h3 className="text-2xl font-bold">Enquiry sent</h3>
        <p className="mt-3 text-slate">Thank you. The council will reply to the email address you gave.</p>
      </div>
    );
  }

  return (
    <form
      action={action}
      // Submitting through a transition keeps what was typed if there is an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-5 rounded-3xl bg-white p-6 text-ink sm:p-8"
    >
      {fields.map((f) => (
        <div key={f.id}>
          <label htmlFor={f.id} className="mb-1.5 block font-semibold">{f.label}</label>
          <input
            id={f.id}
            name={f.id}
            type={f.type}
            autoComplete={f.auto}
            required
            maxLength={120}
            className="field"
            aria-invalid={!!state.errors?.[f.id]}
            aria-describedby={state.errors?.[f.id] ? `${f.id}-error` : undefined}
          />
          <FieldError id={f.id} text={state.errors?.[f.id]} />
        </div>
      ))}
      <fieldset>
        <legend className="mb-1.5 font-semibold">What are you hiring for?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {formats.map(({ name: v }) => (
            <label
              key={v}
              className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[14px] border border-[#8793a3] px-4 has-checked:border-brand-deep has-checked:bg-brand-mist"
            >
              <input type="radio" name="hiring" value={v} required className="size-4 accent-brand-deep" />
              {v}
            </label>
          ))}
        </div>
        <FieldError id="hiring" text={state.errors?.hiring} />
      </fieldset>
      <div>
        <label htmlFor="details" className="mb-1.5 block font-semibold">
          About the role <span className="font-normal text-slate">(optional)</span>
        </label>
        <textarea id="details" name="details" rows={4} maxLength={3000} className="field" />
        <FieldError id="details" text={state.errors?.details} />
      </div>
      <div hidden>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.message && <p role="alert" className="font-semibold text-[#b42318]">{state.message}</p>}
      <button disabled={pending} className="btn btn-brand disabled:opacity-60">
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[#b42318]">{text}</p> : null;
}
