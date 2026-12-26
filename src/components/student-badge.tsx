"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { nstLogo } from "@/content/images";
import { site } from "@/content/site";
import { initialsOf } from "@/lib/student";

gsap.registerPlugin(useGSAP);

const face = "absolute inset-0 overflow-hidden rounded-[22px] bg-white shadow-[0_40px_60px_-30px_#00112bcc] backface-hidden";
const settle = { rotation: 0, duration: 3.2, ease: "elastic.out(1.1, 0.22)", overwrite: "auto" } as const;

// The blue panel with a student ID badge on a lanyard. Decoration only: hidden from screen readers.
// `turned` shows the back of the badge.
export function StudentBadge({ name, turned }: { name: string; turned: boolean }) {
  const swing = useRef<HTMLDivElement>(null);
  const held = useRef(false);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(swing.current, { y: -innerHeight }, { y: 0, duration: 1.1, ease: "power3.out" });
      gsap.fromTo(swing.current, { rotation: 16 }, { rotation: 0, duration: 4, ease: "elastic.out(1.1, 0.22)", delay: 0.2 });
    });
  });

  // Pull the badge sideways and let go
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!held.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(box.left + box.width / 2 - e.clientX, Math.max(e.clientY - box.top, 120)) * (180 / Math.PI);
    gsap.to(swing.current, { rotation: gsap.utils.clamp(-38, 38, angle), duration: 0.25, overwrite: "auto" });
  };
  const release = () => {
    if (!held.current) return;
    held.current = false;
    gsap.to(swing.current, settle);
  };

  return (
    <div
      aria-hidden
      onPointerMove={drag}
      onPointerUp={release}
      onPointerLeave={release}
      className="relative h-[330px] overflow-hidden bg-brand-deep select-none lg:sticky lg:top-0 lg:h-dvh"
    >
      <p className="absolute inset-x-0 bottom-[-.14em] text-center text-[43vw] leading-[.8] font-bold tracking-[-.06em] text-brand lg:text-[24vw]">{site.short}</p>
      <div ref={swing} className="absolute inset-x-0 top-0 mx-auto w-[170px] origin-top lg:w-[290px]">
        <div className="mx-auto h-[36px] w-5 bg-navy lg:h-[max(90px,calc(50dvh-240px))] lg:w-7" />
        <div className="mx-auto h-5 w-9 rounded-b-md bg-[#c5cfdb] lg:h-7 lg:w-12" />
        <div
          onPointerDown={(e) => { if (e.pointerType === "mouse") held.current = true; }}
          className="mt-[-4px] h-[236px] cursor-grab perspective-[1200px] active:cursor-grabbing lg:h-[410px]"
        >
          <div className="relative size-full transition-transform duration-700 transform-3d" style={{ transform: `rotateY(${turned ? 180 : 0}deg)` }}>
            <div className={`${face} flex flex-col p-3.5 lg:p-6`}>
              <span className="mx-auto h-1.5 w-10 rounded-full bg-line lg:h-2.5 lg:w-16" />
              <Image src={nstLogo} alt="" draggable={false} className="mt-3 h-5 w-auto self-start lg:mt-5 lg:h-8" />
              <div className="mt-3 grid flex-1 place-items-center rounded-xl bg-amber text-[3.2rem] font-bold tracking-tight text-navy lg:mt-5 lg:rounded-2xl lg:text-[6rem]">
                {initialsOf(name) || (
                  <svg viewBox="0 0 24 24" className="size-[1.1em]" fill="currentColor"><circle cx="12" cy="8.2" r="4.2" /><path d="M3.5 21c.6-4.9 4-7.4 8.5-7.4s7.9 2.5 8.5 7.4z" /></svg>
                )}
              </div>
              <p className="mt-2.5 truncate text-[17px] leading-tight font-semibold tracking-tight lg:mt-5 lg:text-[26px]">{name || "Your name"}</p>
              <p className="truncate text-[12px] text-slate lg:mt-1 lg:text-base">NST learner</p>
            </div>
            <div className={`${face} grid rotate-y-180 place-items-center bg-navy! text-center text-white`}>
              <p className="text-lg leading-tight font-semibold lg:text-3xl">Learner<br />Career<br />Council</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
