import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import icpc from "@/assets/achievements/icpc-learners.webp";
import satvik from "@/assets/achievements/satvik-prasad.webp";
import sudeshhna from "@/assets/achievements/sudeshhna-behera.webp";
import emergentInterns from "@/assets/results/emergent-interns.webp";
import googleG from "@/assets/results/google-g.svg";
import jigyasu from "@/assets/results/jigyasu-kalyan.webp";
import karan from "@/assets/results/karan-chhillar.webp";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import { gsocLearners } from "@/content/images";
import type { AchievementId } from "@/content/achievements";

const SIZES = "(min-width: 1024px) 50vw, 90vw";

const cutout = (src: StaticImageData, alt: string, className: string) => (
  <Image src={src} alt={alt} sizes={SIZES} className={`relative object-contain object-bottom ${className}`} />
);
// A coloured disc behind the cut-out photos, resting on the bottom edge
const disc = (fill: Fill) => <span aria-hidden className={`absolute bottom-0 left-1/2 aspect-[2/1] h-[72%] max-w-full -translate-x-1/2 rounded-t-full ${FILLS[fill]}`} />;

const badge = (name: string, photo: StaticImageData, tilt: string) => (
  <div className={`${tilt} w-[min(46cqw,62cqh)] shrink-0 rounded-[5cqh] bg-white p-[3.5cqh] text-ink`}>
    <div className="flex items-center justify-between text-[max(13px,4cqh)] leading-none font-semibold"><Image src={googleG} alt="" className="size-[max(18px,6cqh)]" />Intern</div>
    <Image src={photo} alt={`${name}, learner and Google intern`} sizes="(min-width: 1024px) 30vw, 45vw" className="mt-[3cqh] aspect-[8/7] w-full rounded-[3cqh] object-cover" />
    <p className="mt-[3cqh] text-[max(13px,min(5cqh,4.2cqw))] leading-tight font-semibold">{name}</p>
  </div>
);

// One dot for each of the 167 nations that entered, spiralling out from India in the middle.
const DOTS = Array.from({ length: 167 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 7.3 * Math.sqrt(i);
  return { x: (100 + radius * Math.cos(angle)).toFixed(1), y: (100 + radius * Math.sin(angle)).toFixed(1) };
});

const FRAMES: [Shape, Fill][] = [["arch", "amber"], ["circle", "sky"], ["square", "brick"], ["leaf", "brand"]];

const ART: Record<AchievementId, ReactNode> = {
  google: <div className="flex h-full items-end justify-center pb-[5cqh]">{badge("Jigyasu Kalyan", jigyasu, "-rotate-5")}{badge("Karan Chhillar", karan, "rotate-4 ml-[1cqw]")}</div>,
  emergent: <>{disc("white")}{cutout(emergentInterns, "Learners who interned at Emergent", "size-full")}</>,
  // This photo is cropped at its right edge, so the panel behind it ends in the same place
  icpc: (
    <div className="absolute bottom-0 left-1/2 aspect-[686/512] w-[min(100cqw,134cqh)] -translate-x-1/2">
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[72%] rounded-tl-[50%] bg-brand" />
      {cutout(icpc, "Three learners in Newton School of Technology hoodies", "size-full")}
    </div>
  ),
  worldquant: <>{disc("amber")}<div className="flex h-full items-end justify-center">{cutout(satvik, "Satvik Prasad", "h-full w-auto max-w-[54%]")}{cutout(sudeshhna, "Sudeshhna Behera", "-ml-[7%] h-[92%] w-auto max-w-[54%]")}</div></>,
  nasa: (
    <svg viewBox="0 0 200 200" role="img" aria-label="167 dots, one for each nation that entered, with one highlighted" className="size-full pb-[4cqh]">
      {DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={i ? 2.6 : 5} className={i ? "fill-sky/60" : "fill-amber"} />)}
    </svg>
  ),
  gsoc: (
    <ul className="absolute bottom-0 left-1/2 grid w-[min(100cqw,133cqh)] -translate-x-1/2 grid-cols-4">
      {gsocLearners.map((l, i) => {
        const [shape, fill] = FRAMES[(i + Math.floor(i / 4)) % FRAMES.length];
        return <li key={l.name} className={`aspect-square overflow-hidden ${SHAPES[shape]} ${FILLS[fill]}`}><Image src={l.photo} alt={l.name} sizes="(min-width: 1024px) 12vw, 24vw" className="size-full object-cover" /></li>;
      })}
    </ul>
  ),
};

// Fills its parent, which needs a height. Everything inside is sized from that box.
export function AchievementArt({ id }: { id: AchievementId }) {
  return <div className="@container-size relative size-full">{ART[id]}</div>;
}
