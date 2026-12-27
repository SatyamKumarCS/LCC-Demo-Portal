"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { MOTION } from "@/components/motion/gsap";
import { currentOf, isComplete, type Domain, type Milestone } from "@/lib/portal-types";

const TONES = ["var(--color-amber)", "var(--color-sky)", "var(--color-brick)", "color-mix(in srgb, var(--color-brand-deep) 12%, white)", "color-mix(in srgb, var(--color-amber) 40%, white)"];
const SIDES = ["front", "right", "back", "left", "top"];

// One 3D block for a milestone. It fills from the bottom as its tasks are done.
function Block({ milestone: m, i, column }: { milestone: Milestone; i: number; column: number }) {
  const filled = isComplete(m) ? 100 : Math.round((m.done / m.of) * 100);
  return (
    <span className="tower-block" data-empty={!filled || undefined} style={{ "--i": i, "--at": `${column * 0.09 + i * 0.13}s`, "--fill": filled / 100 } as CSSProperties}>
      {SIDES.map((side) => <span key={side} className={`tower-${side}`} />)}
    </span>
  );
}

// The five domains as towers of milestones, first at the bottom. They turn a little with the pointer,
// and a tower spins open when it is pointed at or focused. The words below carry the same facts.
export function MilestoneTowers({ domains }: { domains: Domain[] }) {
  const list = useRef<HTMLUListElement>(null);
  const turn = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !matchMedia(MOTION).matches) return;
    const box = list.current!.getBoundingClientRect();
    list.current!.style.setProperty("--turn", `${(((e.clientX - box.left) / box.width) * 2 - 1) * 24}deg`);
  };
  return (
    <ul ref={list} onPointerMove={turn} onPointerLeave={() => list.current!.style.setProperty("--turn", "0deg")} className="grid grid-cols-5">
      {domains.map((d, column) => {
        const now = currentOf(d);
        return (
          <li key={d.key} style={{ "--tone": TONES[column % TONES.length] } as CSSProperties} className="min-w-0">
            <Link href={`/students/milestones?domain=${d.key}`} scroll={false} className="tower-link flex h-full flex-col items-center rounded-2xl pt-4 @xl:px-1 pb-2 text-center transition-colors hover:bg-white/10 focus-visible:-outline-offset-3">
              <span aria-hidden className="tower" style={{ "--count": d.milestones.length } as CSSProperties}>
                <span className="tower-floor" />
                {d.milestones.map((m, i) => <Block key={m.code} milestone={m} i={i} column={column} />)}
              </span>
              <span className="mt-5 text-[13px] max-[350px]:text-xs leading-4 font-semibold @xl:mt-7 @xl:text-[15px] @xl:leading-5"><span aria-hidden className="@4xl:hidden">{d.short}</span><span className="@max-4xl:sr-only">{d.name}</span></span>
              <span className="text-[13px] leading-[18px] text-brand-mist">
                {now ? <><strong className="font-semibold text-white">{now.code}</strong> <span className="whitespace-nowrap">{now.done}/{now.of}<span className="@max-xl:sr-only"> tasks</span></span></> : "Complete"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
