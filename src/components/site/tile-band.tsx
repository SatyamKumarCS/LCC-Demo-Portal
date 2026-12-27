"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, type CSSProperties } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import { onOpen } from "@/components/motion/on-open";
import { isPaused } from "@/components/motion/paused";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import { companyLogos, portraits } from "@/content/images";
import { site } from "@/content/site";

type Piece = {
  shape: Shape; fill: Fill; turn?: number; photo?: string; logo?: string; mark?: boolean;
  at: [x: number, y: number];     // 11 by 3, tablets and up
  small?: [x: number, y: number]; // 5 by 4, phones; left out there if missing
};

const PIECES: Piece[] = [
  { shape: "leaf", fill: "sky", at: [0, 0], small: [0, 0] },
  { shape: "square", fill: "brand", photo: "Swarnim Balpande", at: [1, 0], small: [1, 0] },
  { shape: "arch", fill: "amber", photo: "Koyna Arya", at: [2, 0], small: [2, 0] },
  { shape: "slot", fill: "none", at: [3, 0], small: [3, 0] },
  { shape: "cut", fill: "brick", at: [4, 0], small: [4, 0] },
  { shape: "triangle", fill: "ink", at: [5, 0] },
  { shape: "square", fill: "white", logo: "Razorpay", at: [6, 0] },
  { shape: "circle", fill: "sky", photo: "Himanshu Mishra", at: [7, 0], small: [0, 1] },
  { shape: "slot", fill: "none", at: [8, 0] },
  { shape: "quarter", fill: "brand", turn: 1, at: [9, 0], small: [1, 1] },
  { shape: "square", fill: "amber", at: [10, 0] },
  { shape: "triangle", fill: "brick", at: [0, 1], small: [3, 1] },
  { shape: "square", fill: "white", logo: "Sarvam", at: [1, 1], small: [4, 1] },
  { shape: "slot", fill: "none", at: [2, 1] },
  { shape: "circle", fill: "sky", photo: "Vinayak Mohakud", at: [3, 1] },
  { shape: "quarter", fill: "amber", turn: 2, at: [4, 1] },
  { shape: "square", fill: "brand", mark: true, at: [5, 1], small: [2, 1] },
  { shape: "arch", fill: "brick", photo: "Tanima Samanta", at: [6, 1], small: [0, 2] },
  { shape: "square", fill: "sky", at: [7, 1], small: [1, 2] },
  { shape: "square", fill: "white", logo: "Swiggy", at: [8, 1], small: [2, 2] },
  { shape: "leaf", fill: "ink", turn: 1, at: [9, 1], small: [4, 2] },
  { shape: "slot", fill: "none", at: [10, 1], small: [3, 2] },
  { shape: "slot", fill: "none", at: [0, 2], small: [0, 3] },
  { shape: "circle", fill: "amber", at: [1, 2], small: [1, 3] },
  { shape: "square", fill: "ink", photo: "Ananya Pandey", at: [2, 2], small: [2, 3] },
  { shape: "triangle", fill: "brand", turn: 2, at: [3, 2], small: [3, 3] },
  { shape: "square", fill: "white", logo: "Licious", at: [4, 2] },
  { shape: "cut", fill: "sky", turn: 3, at: [5, 2] },
  { shape: "slot", fill: "none", at: [6, 2] },
  { shape: "square", fill: "brick", at: [7, 2], small: [4, 3] },
  { shape: "arch", fill: "brand", photo: "Manthan Subhash Ziman", at: [8, 2] },
  { shape: "square", fill: "white", logo: "Zoomcar", at: [9, 2] },
  { shape: "leaf", fill: "sky", at: [10, 2] },
];

const logos: Record<string, StaticImageData> = Object.fromEntries(companyLogos.map((c) => [c.name, c.logo]));

// Tiles trade places with the open slots beside them, like a sliding puzzle: a few times a second on
// their own, and at once when the pointer reaches one.
export function TileBand() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION, wide: "(min-width: 768px)" }, (context) => {
      const { conditions } = context;
      if (!conditions!.motion) return;
      const wide = conditions!.wide;
      const elements = [...root.current!.children] as HTMLElement[];
      const pieces = PIECES.flatMap((p, i) => {
        const home = wide ? p.at : p.small;
        return home ? [{ el: elements[i], home, x: home[0], y: home[1], slot: p.shape === "slot", fixed: !!p.mark, moving: false }] : [];
      });
      type Mover = (typeof pieces)[number];

      // Arrival: everything drops in from above, the middle last
      const arrival = gsap.from(pieces.filter((p) => !p.slot).map((p) => p.el), {
        yPercent: (i) => -140 - (i % 4) * 60, opacity: 0, duration: 1, ease: "power4.out", delay: 0.25,
        stagger: { each: 0.022, from: "random" }, paused: true,
      });

      const slotBeside = (p: Mover) => pieces.find((s) => s.slot && !s.moving && Math.abs(s.x - p.x) + Math.abs(s.y - p.y) === 1);
      // Swaps never stop, so GSAP is told not to record each one. The cleanup below undoes them all at once.
      const swap = (p: Mover, slot: Mover, duration = 0.75) => context.ignore(() => {
        const [x, y] = [p.x, p.y];
        [p.x, p.y, slot.x, slot.y] = [slot.x, slot.y, x, y];
        p.moving = slot.moving = true;
        gsap.to(p.el, {
          xPercent: (p.x - p.home[0]) * 100, yPercent: (p.y - p.home[1]) * 100, duration, ease: "power3.inOut",
          onComplete: () => { p.moving = slot.moving = false; },
        });
        gsap.set(slot.el, { xPercent: (x - slot.home[0]) * 100, yPercent: (y - slot.home[1]) * 100, opacity: 0 });
        gsap.to(slot.el, { opacity: 1, duration: 0.4, delay: duration * 0.7 });
      });

      let last: Mover | null = null;
      let onScreen = true;
      const step = () => {
        turn.restart(true);
        if (!onScreen || isPaused() || document.hidden) return;
        const ready = pieces.filter((p) => !p.slot && !p.fixed && !p.moving && p !== last && slotBeside(p));
        if (!ready.length) return;
        last = gsap.utils.random(ready);
        swap(last, slotBeside(last)!);
      };
      const turn = gsap.delayedCall(0.55, step).pause();
      const begin = gsap.delayedCall(1.7, () => turn.restart(true)).pause();
      const forget = onOpen(() => { arrival.play(); begin.play(); });
      const trigger = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (self) => { onScreen = self.isActive; } });

      const over = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || isPaused()) return;
        const piece = pieces.find((p) => p.el === (e.target as Element).closest("[data-piece]"));
        if (!piece || piece.slot || piece.fixed || piece.moving) return;
        const slot = slotBeside(piece);
        if (slot) swap(piece, slot, 0.5);
      };
      const el = root.current!;
      el.addEventListener("pointerover", over);
      return () => {
        el.removeEventListener("pointerover", over); forget(); turn.kill(); begin.kill(); trigger.kill();
        const moved = pieces.map((p) => p.el);
        gsap.killTweensOf(moved);
        gsap.set(moved, { clearProps: "transform,opacity" });
      };
    });
  }, { scope: root });

  return (
    <div ref={root} aria-hidden className="relative aspect-[5/4] [--cols:5] [--rows:4] md:aspect-[11/3] md:[--cols:11] md:[--rows:3]">
      {PIECES.map((p, i) => (
        <div
          key={i}
          data-piece
          data-lcc={p.mark || undefined}
          style={{ "--sx": p.small?.[0] ?? 0, "--sy": p.small?.[1] ?? 0, "--wx": p.at[0], "--wy": p.at[1] } as CSSProperties}
          className={`absolute [--x:var(--sx)] [--y:var(--sy)] top-[calc(var(--y)*100%/var(--rows))] left-[calc(var(--x)*100%/var(--cols))] h-[calc(100%/var(--rows)+0.5px)] w-[calc(100%/var(--cols)+0.5px)] md:[--x:var(--wx)] md:[--y:var(--wy)] ${p.small ? "" : "max-md:hidden"} ${p.mark ? "z-20" : ""}`}
        >
          <div className={`absolute overflow-hidden ${p.shape === "slot" ? "inset-[9%] text-ink" : "inset-0"} ${SHAPES[p.shape]} ${FILLS[p.fill]}`} style={p.turn ? { rotate: `${p.turn * 90}deg` } : undefined}>
            {p.photo && <Image src={portraits[p.photo]} alt="" preload={i < 4} sizes="(min-width: 768px) 9vw, 20vw" className="size-full object-cover" />}
            {p.logo && <span className="grid size-full place-items-center p-[14%]"><Image src={logos[p.logo]} alt="" sizes="120px" className="max-h-[46%] w-auto object-contain" /></span>}
            {p.mark && <span className="grid size-full place-items-center text-[clamp(1.1rem,2.3vw,2.3rem)] font-bold tracking-[-0.05em] text-white">{site.short}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
