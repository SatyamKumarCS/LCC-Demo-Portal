import type { CSSProperties, ReactNode } from "react";
import { Scene } from "@/components/motion/scene";
import { Person, type Look } from "@/components/ui/person";
import { ArrowLink } from "@/components/ui/arrow-link";
import { FILLS, type Fill } from "@/components/ui/tile";
import { site, steps } from "@/content/site";

const crew: Look[] = [
  { skin: 2, hair: "long", hairColour: 1, top: "hoodie", fill: "amber", colour: "sky", face: "grin", prop: "none", tilt: -3 },
  { skin: 4, hair: "curly", hairColour: 0, top: "tee", fill: "white", colour: "brick", face: "smile", extras: ["round"], prop: "none", tilt: 3 },
  { skin: 1, hair: "quiff", hairColour: 0, top: "shirt", fill: "brand", colour: "amber", face: "smile", prop: "none", tilt: -2 },
];
const Face = ({ i, id, className = "" }: { i: number; id: string; className?: string }) => (
  <span className={`block overflow-hidden ${FILLS[crew[i].colour]} ${className}`}><Person look={crew[i]} id={`${id}${i}`} className="mx-auto mt-[4%] w-[88%]" /></span>
);

const CHIP = "rounded-full px-4 py-2 text-[15px] font-semibold";
const PICTURES: ReactNode[] = [
  <span key="form" data-pop className="block w-[min(208px,62cqw)] rounded-2xl bg-white p-3">
    <span className="block rounded-lg border border-ink/50 px-3 py-2 text-sm">you@company.com</span>
    <span className="mt-2 block rounded-lg bg-ink px-3 py-2 text-center text-sm font-semibold text-white">Register</span>
  </span>,
  <span key="chips" className="flex max-w-60 flex-wrap justify-end gap-2">
    <span data-pop className={`${CHIP} bg-ink text-white`}>Backend</span>
    <span data-pop className={`${CHIP} rotate-3 bg-white`}>6 months</span>
    <span data-pop className={`${CHIP} -rotate-2 bg-brick`}>Bengaluru</span>
    <span data-pop className={`${CHIP} bg-sky`}>From January</span>
  </span>,
  <span key="profiles" className="flex">
    {crew.map((_, i) => <span key={i} data-pop className="not-first:-ml-6"><Face i={i} id="profile" className={`aspect-[3/4] w-[min(96px,26cqw)] rounded-xl border-4 border-white ${["-rotate-8", "", "rotate-8"][i]}`} /></span>)}
  </span>,
  <span key="interview" className="flex items-end gap-2 text-ink">
    <span data-pop><Face i={0} id="talk" className="size-[min(96px,26cqw)] rounded-full" /></span>
    <span data-pop className="mb-14 rounded-2xl rounded-bl-none bg-white px-4 py-2 text-sm font-semibold">You’re hired</span>
  </span>,
  <span key="day" data-pop className="grid w-32 rotate-4 overflow-hidden rounded-2xl bg-ink text-center text-white">
    <span className="bg-brick py-1.5 text-sm font-semibold text-ink">Monday</span>
    <span className="py-4 text-3xl leading-none font-semibold tracking-tight">Day 1</span>
  </span>,
];
const TONES: Fill[] = ["sky", "amber", "brick", "deep", "white"];

export function HiringSteps() {
  return (
    <Scene run="stairs" className="motion-safe:lg:h-[560svh]">
      <section id="hire" data-nav="dark" className="h-full -scroll-mt-24 bg-ink text-white">
        <div className="top-0 overflow-hidden max-lg:py-20 motion-safe:lg:sticky motion-safe:lg:h-svh motion-safe:lg:min-h-[560px] motion-reduce:py-24">
          <div className="wrap flex flex-wrap items-start justify-between gap-6 motion-safe:lg:pt-[max(104px,13svh)]">
            <div>
              <p className="hand origin-left -rotate-2 text-amber">how it works</p>
              <h2 data-title className="title mt-3">Five steps<br />to a new team</h2>
            </div>
            <ArrowLink href="/#enquiry" light>Take the first step</ArrowLink>
          </div>
          <div className="max-lg:wrap max-lg:mt-10 motion-reduce:lg:wrap motion-reduce:lg:mt-12">
            <ol data-flight className="stairs">
              {steps.map((s, i) => (
                <li key={s.title} data-stair style={{ "--i": i } as CSSProperties} className={`stair @container flex flex-col rounded-[24px] p-5 text-ink sm:p-7 ${FILLS[TONES[i]]} ${TONES[i] === "deep" ? "text-white!" : ""}`}>
                  {i === steps.length - 1 && (
                    <span aria-hidden className="stair-only stair-top">
                      {crew.map((_, c) => <span key={c} data-cheer><Face i={c} id="team" className="size-full rounded-t-2xl" /></span>)}
                      <span className="tile-slot rounded-2xl text-white" />
                    </span>
                  )}
                  <div className="flex min-h-[140px] items-start justify-between gap-4">
                    <span className="shout text-[clamp(6rem,17svh,9.5rem)] leading-[0.75]!">{i + 1}</span>
                    <span aria-hidden className="min-w-0">{PICTURES[i]}</span>
                  </div>
                  <h3 className="mt-[min(24px,2.6svh)] text-[clamp(1.5rem,2.3vw,2.2rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">{s.title}</h3>
                  <p className="mt-2.5 text-[17px] leading-snug">{s.text}</p>
                </li>
              ))}
              <li role="presentation" aria-hidden data-hopper className="stair-only hopper">
                <span className="grid size-full place-items-center rounded-2xl bg-brand text-[clamp(1.4rem,4svh,2.2rem)] font-semibold tracking-[-0.05em] text-white">{site.short}</span>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </Scene>
  );
}
