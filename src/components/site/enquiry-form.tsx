"use client";

import { startTransition, useActionState } from "react";
import { sendEnquiry, type EnquiryState } from "@/app/actions";
import { CtaParts } from "@/components/ui/arrow-link";
import { formats } from "@/content/site";

const initial: EnquiryState = { status: "idle" };
// One tile colour for each hiring format
const FORMAT_TONES = ["bg-sky", "bg-amber", "bg-brick", "bg-brand-mist"];
const fields = [
  { id: "company", label: "Company", type: "text", auto: "organization" },
  { id: "name", label: "Your name", type: "text", auto: "name" },
  { id: "email", label: "Work email", type: "email", auto: "email" },
] as const;

export function EnquiryForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial);

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-[28px] bg-white p-8 sm:p-10">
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
      className="grid gap-7 rounded-[28px] bg-white p-5 sm:p-9"
    >
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">What are you hiring for?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {formats.map(({ name, detail }, i) => (
            <label key={name} className={`group relative flex min-h-[132px] cursor-pointer flex-col justify-between gap-5 rounded-[20px] p-5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-amber ${FORMAT_TONES[i]} has-checked:bg-ink has-checked:text-white`}>
              <span className="flex items-start justify-between gap-3 text-xl leading-tight font-semibold tracking-tight">
                {name}
                <input type="radio" name="hiring" value={name} required className="mt-1 size-5 shrink-0 accent-brand outline-none" />
              </span>
              <span className="text-[15px] leading-snug">{detail}</span>
            </label>
          ))}
        </div>
        <FieldError id="hiring" text={state.errors?.hiring} />
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.id} className="first:sm:col-span-2">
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
      </div>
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
      <button disabled={pending} className="cta justify-self-start"><CtaParts>{pending ? "Sending…" : "Send enquiry"}</CtaParts></button>
    </form>
  );
}

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[#b42318]">{text}</p> : null;
}
