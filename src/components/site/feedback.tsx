"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/components/motion/gsap";
import { Arrow } from "@/components/ui/arrow-link";
import { SectionTitle } from "@/components/ui/section-title";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import { portraits, recruiterLogos } from "@/content/images";
import { feedback } from "@/content/site";

// Only reviews with a named learner are shown.
const reviews = feedback.filter((f) => f.learners.length > 0);
const FRAMES: [Shape, Fill][] = [["arch", "amber"], ["circle", "sky"], ["leaf", "brick"], ["square", "brand"]];
const two = (n: number) => String(n).padStart(2, "0");

export function Feedback() {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ index: 0, by: 0 });
  const review = reviews[at.index];
  const [shape, fill] = FRAMES[at.index % FRAMES.length];

  useGSAP(() => {
    if (!at.by || !matchMedia(MOTION).matches) return;
    gsap.from("[data-part]", { x: 60 * at.by, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 });
    gsap.from("[data-face]", { xPercent: 100 * at.by, duration: 0.7, ease: "power4.out" });
  }, { scope: root, dependencies: [at], revertOnUpdate: true });

  const go = (by: number) => setAt(({ index }) => ({ index: (index + by + reviews.length) % reviews.length, by }));
  const arrow = (by: number, label: string) => (
    <button type="button" aria-label={label} onClick={() => go(by)} className="grid h-14 w-12 cursor-pointer place-items-center rounded-[50%] bg-ink text-white transition-colors hover:bg-amber hover:text-ink" style={{ rotate: `${by * 18}deg` }}>
      <Arrow className={`size-4 ${by > 0 ? "rotate-[27deg]" : "-rotate-[117deg]"}`} />
    </button>
  );

  return (
    <section id="feedback" className="band">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <SectionTitle label="from the managers">What they say<br />after hiring</SectionTitle>
        <p className="max-w-[34ch] text-slate">Summarised from feedback on the college’s Placements page.</p>
      </div>
      <div ref={root} role="group" aria-roledescription="carousel" aria-label="Feedback from hiring managers" className="mt-[clamp(36px,5vw,72px)] border-y border-rule">
        <div className="wrap">
          <div className="relative grid border-x border-rule lg:grid-cols-[minmax(280px,26vw)_1fr]">
            {["-top-[3.5px] -left-[3.5px]", "-top-[3.5px] -right-[3.5px]", "-bottom-[3.5px] -left-[3.5px]", "-right-[3.5px] -bottom-[3.5px]"].map((n) => <span key={n} aria-hidden className={`absolute z-10 size-1.5 bg-ink ${n}`} />)}
            <div className="overflow-hidden border-rule max-lg:border-b lg:border-r">
              <div data-face className={`grid aspect-square place-items-center overflow-hidden max-lg:max-w-[240px] ${SHAPES[shape]} ${FILLS[fill]}`}>
                {portraits[review.learners[0]]
                  ? <Image src={portraits[review.learners[0]]} alt="" sizes="26vw" className="size-full object-cover" />
                  : <span aria-hidden className="text-[8rem] font-semibold tracking-tighter">{review.learners[0][0]}</span>}
              </div>
            </div>
            <div className="flex min-h-[380px] flex-col justify-between gap-10 p-5 sm:p-10">
              <div aria-live="polite" className="overflow-hidden">
                <p data-part className="statement max-w-[26ch]">{review.text}</p>
                <div data-part className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Image src={recruiterLogos[review.company]} alt="" className="h-9 w-auto max-w-[130px] object-contain mix-blend-multiply" />
                  <p className="leading-snug">
                    <span className="block font-semibold">{review.role}, {review.company}</span>
                    <span className="text-slate">about {review.learners.join(" and ")}, NST {review.learners.length > 1 ? "learners" : "learner"}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{two(at.index + 1)}<span className="text-slate">/{two(reviews.length)}</span></p>
                <div className="flex gap-3">{arrow(-1, "Previous review")}{arrow(1, "Next review")}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
