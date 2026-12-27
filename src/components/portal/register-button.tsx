"use client";

import { useState, useTransition } from "react";
import { register } from "@/app/students/portal";
import { useNow } from "@/lib/now";
import { change } from "@/lib/portal";
import { isOpen, type MyActivity } from "@/lib/portal-types";

const stamp = (at: string) => new Date(at).toISOString().replace(/[-:]|\.\d+/g, "");
const escape = (text: string) => text.replace(/([\\,;])/g, "\\$1");

// Saves a calendar file that Google, Apple and Outlook calendars can open
function addToCalendar(a: MyActivity) {
  const file = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LCC//Student portal//EN", "BEGIN:VEVENT", `UID:${a.id}@lcc`, `DTSTAMP:${stamp(a.starts)}`,
    `DTSTART:${stamp(a.starts)}`, `DTEND:${stamp(a.ends)}`, `SUMMARY:${escape(a.title)}`, `DESCRIPTION:${escape(a.about)}`, `LOCATION:${escape(a.where)}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  link.download = `${a.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Registers for a contest or event, right where it is listed. `brief` leaves out the extra choices.
export function RegisterButton({ activity, brief = false }: { activity: MyActivity; brief?: boolean }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const open = isOpen(activity, useNow());
  const mine = !!activity.registeredAt;
  const send = (going: boolean) => start(async () => setError(await change(() => register(activity.id, going))));
  const text = "min-h-9 cursor-pointer text-[13px] font-semibold underline-offset-4 hover:underline disabled:cursor-wait disabled:opacity-60 pointer-coarse:min-h-11";
  const label = <span className="sr-only"> for {activity.title}</span>;

  return (
    <div className="relative flex flex-wrap items-center gap-x-3">
      {mine ? (
        <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-good-soft px-3 text-[13px] font-semibold text-good">
          <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3"><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>
          Registered{label}
        </span>
      ) : open ? (
        <button type="button" disabled={busy} onClick={() => send(true)} className="p-btn p-btn-main min-h-9 px-4 py-1 text-[13px] disabled:cursor-wait disabled:opacity-70 pointer-coarse:min-h-11">
          {busy ? "Registering…" : "Register"}{label}
        </button>
      ) : <span className="inline-flex min-h-9 items-center text-[13px] font-semibold text-slate">Registration closed</span>}
      {mine && !brief && <button type="button" onClick={() => addToCalendar(activity)} className={text}>Add to calendar{label}</button>}
      {mine && !brief && open && <button type="button" disabled={busy} onClick={() => send(false)} className={`${text} text-slate`}>{busy ? "Cancelling…" : "Cancel"}<span className="sr-only"> registration{label}</span></button>}
      <p role="alert" className={error ? "w-full pt-1 text-[13px] leading-[18px] text-bad" : "sr-only"}>{error}</p>
    </div>
  );
}
