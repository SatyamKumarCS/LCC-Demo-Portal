"use client";

import { Flip } from "gsap/Flip";
import { useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/components/motion/gsap";
import { PersonUse } from "@/components/ui/person";
import { FILLS } from "@/components/ui/tile";
import { domains, sampleTeam, slug, team, type Member } from "@/content/team";

gsap.registerPlugin(Flip);

const dark = (m: Member) => (m.look.colour === "brand" ? "text-white" : "");
const backdrop = (m: Member) => (m.look.colour === "white" ? "bg-paper" : FILLS[m.look.colour]);
const count = (domain: string) => team.filter((m) => m.domain === domain).length;

export function TeamWall() {
  const [domain, setDomain] = useState("");
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const before = useRef<Flip.FlipState | null>(null);
  const shown = team.filter((m) => !domain || m.domain === domain);

  const choose = (next: string) => {
    if (matchMedia(MOTION).matches) before.current = Flip.getState(root.current!.querySelectorAll("[data-member]"));
    setDomain(next);
  };
  // Cards slide to their new places; the ones that join grow in
  useGSAP(() => {
    if (!before.current) return;
    Flip.from(before.current, {
      targets: "[data-member]", duration: 0.65, ease: "power3.inOut", stagger: 0.015, absolute: false,
      onEnter: (els) => gsap.fromTo(els, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: 0.2, clearProps: "transform,opacity" }),
    });
    before.current = null;
  }, { scope: root, dependencies: [domain] });

  const show = (m: Member) => { setOpen(team.indexOf(m)); dialog.current!.showModal(); };
  // Moves inside the chosen domain
  const move = (by: number) => {
    const at = shown.indexOf(team[open]);
    setOpen(team.indexOf(shown[(at + by + shown.length) % shown.length]));
  };
  const person = team[open];

  return (
    <div ref={root} className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 data-title className="shout text-[clamp(2.9rem,8.6vw,9rem)]">Meet<br />the team</h2>
        <div className="max-w-[38ch]">
          <p className="lead font-medium">Pick a person to see what to ask them about.</p>
          {sampleTeam && <p className="mt-4 rounded-lg bg-warn-soft px-3 py-2 text-[15px] leading-snug text-warn">Sample team. These names, roles and portraits are placeholders.</p>}
        </div>
      </div>

      <div role="group" aria-label="Show a domain" className="mt-10 flex flex-wrap gap-2">
        {["", ...domains].map((d) => (
          <button key={d} type="button" aria-pressed={domain === d} onClick={() => choose(d)} className="min-h-11 cursor-pointer rounded-full border border-rule px-4 text-[15px] font-semibold transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
            {d || "Everyone"} <span className="font-medium opacity-75">{d ? count(d) : team.length}</span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">Showing {shown.length} people</p>

      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((m) => (
          <li key={m.name} data-member data-flip-id={slug(m.name)}>
            <button type="button" aria-haspopup="dialog" onClick={() => show(m)} className="group block w-full cursor-pointer text-left">
              <span className={`relative block aspect-[4/5] overflow-hidden rounded-xl ${backdrop(m)}`}>
                <PersonUse id={slug(m.name)} className="absolute inset-x-[4%] bottom-0 w-[92%] origin-bottom transition-transform duration-600 ease-place group-hover:-translate-y-[27%] group-focus-visible:-translate-y-[27%]" />
                {/* Slides up under the portrait on hover; the same words are in the dialog */}
                <span aria-hidden className="absolute inset-x-0 bottom-0 flex h-[28%] translate-y-full items-center bg-ink px-4 text-[clamp(0.85rem,1.25vw,1.15rem)] leading-snug font-medium text-white transition-transform duration-600 ease-place group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:px-5">{m.line}</span>
              </span>
              <span className="mt-3 block text-lg leading-tight font-semibold tracking-tight sm:text-xl">{m.name}</span>
              <span className="mt-1 block text-[15px] leading-snug text-slate">{m.role}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="member-name"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
        className="member m-auto max-h-[calc(100svh-24px)] w-[min(1080px,calc(100vw-24px))] max-w-none overflow-y-auto rounded-3xl bg-white text-ink backdrop:bg-ink/70"
      >
        <div className="grid md:min-h-[min(640px,calc(100svh-24px))] md:grid-cols-[0.85fr_1fr]">
          <div className={`relative overflow-hidden max-md:h-[min(300px,38svh)] ${backdrop(person)} ${dark(person)}`}>
            <p className="tag absolute top-6 left-6">{person.campus}</p>
            <PersonUse key={person.name} id={slug(person.name)} className="slot-in absolute bottom-0 left-1/2 w-full -translate-x-1/2 max-md:h-[94%]" />
          </div>
          <div className="flex flex-col p-6 sm:p-9">
            <div className="flex justify-end gap-2">
              {([["Previous person", -1, "M9 2 4 7l5 5"], ["Next person", 1, "m5 2 5 5-5 5"]] as const).map(([label, by, path]) => (
                <button key={label} type="button" aria-label={label} onClick={() => move(by)} className="grid size-11 cursor-pointer place-items-center rounded-full border border-rule hover:border-ink">
                  <svg aria-hidden viewBox="0 0 14 14" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={path} /></svg>
                </button>
              ))}
              <button type="button" aria-label="Close" onClick={() => dialog.current!.close()} className="grid size-11 cursor-pointer place-items-center rounded-full bg-ink text-white">
                <svg aria-hidden viewBox="0 0 14 14" className="size-4" stroke="currentColor" strokeWidth="1.8"><path d="m2 2 10 10M12 2 2 12" /></svg>
              </button>
            </div>
            <div aria-live="polite" className="mt-auto pt-8">
              <h3 id="member-name" className="shout text-[clamp(2.4rem,5.4vw,4.6rem)]">{person.name}</h3>
              <p className="mt-3 text-lg font-medium">{person.role}<span className="block text-slate">{person.domain}</span></p>
              <p className="statement mt-7 text-[clamp(1.25rem,2vw,1.7rem)]!">“{person.line}”</p>
              <h4 className="mt-7 border-t border-rule pt-4 text-[15px] font-semibold">Ask about</h4>
              <ul className="mt-2.5 flex flex-wrap gap-2">{person.ask.map((a) => <li key={a} className="rounded-full bg-brand-mist px-3.5 py-1.5 text-[15px]">{a}</li>)}</ul>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
