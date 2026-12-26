import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import icpc from "@/assets/achievements/icpc-learners.webp";
import satvik from "@/assets/achievements/satvik-prasad.webp";
import sudeshhna from "@/assets/achievements/sudeshhna-behera.webp";

const cutout = (src: StaticImageData, alt: string, className: string) => (
  <Image data-cutout src={src} alt={alt} sizes="(min-width: 1024px) 520px, 90vw" className={className} />
);

// One dot for each of the 167 nations that entered, spiralling out from India in the middle.
const DOTS = Array.from({ length: 167 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 7.3 * Math.sqrt(i);
  return { x: (100 + radius * Math.cos(angle)).toFixed(1), y: (100 + radius * Math.sin(angle)).toFixed(1) };
});

const FIGURE = "text-[clamp(3.5rem,9.5vw,8rem)] leading-[.9] font-medium tracking-[-0.05em] whitespace-nowrap";

const panels: { name: string; tone: string; figure: ReactNode; text: string; note?: string; art: ReactNode }[] = [
  {
    name: "ICPC Prelims 2026",
    tone: "card-dark",
    figure: <>Rank <span data-count-from="523" data-count-to="17">17</span></>,
    text: "for our top team, out of 3,883. Last year it was 523.",
    note: "Four teams made India’s top 100, the seventh most of any college.",
    art: cutout(icpc, "Three learners in Newton School of Technology hoodies", "mx-auto w-full max-w-[520px]"),
  },
  {
    name: "WorldQuant IQC 2026",
    tone: "bg-amber",
    figure: "India #4",
    text: "on our first attempt at this global quant finance contest.",
    note: "National finalists: Satvik Prasad and Sudeshhna Behera.",
    art: (
      <div className="flex items-end justify-center">
        {cutout(satvik, "Satvik Prasad", "h-[clamp(240px,34vw,400px)] w-auto")}
        {cutout(sudeshhna, "Sudeshhna Behera", "-ml-[7%] h-[clamp(220px,31vw,365px)] w-auto")}
      </div>
    ),
  },
  {
    name: "NASA",
    tone: "bg-brand-deep text-white",
    figure: "2 teams",
    text: "selected for global judging, from entries across 167 nations.",
    art: (
      <svg data-dots viewBox="0 0 200 200" role="img" aria-label="167 dots, one for each nation that entered, with one highlighted" className="mx-auto mb-[clamp(26px,4vw,56px)] w-full max-w-[380px] lg:mt-[clamp(26px,4vw,56px)]">
        {DOTS.map((d, i) => <circle key={i} data-dot cx={d.x} cy={d.y} r={i ? 2.6 : 5} className={i ? "fill-white/45" : "fill-amber"} />)}
      </svg>
    ),
  },
];

// Panels stack over each other on wide screens; on phones they are a plain list.
export function Achievements() {
  return (
    <ol className="mt-10 grid gap-5">
      {panels.map((p, i) => (
        <li key={p.name} className="lg:sticky" style={{ top: 88 + i * 18 }}>
          <article data-panel className={`grid overflow-hidden rounded-[32px] lg:min-h-[min(500px,72vh)] lg:grid-cols-[1.1fr_1fr] ${p.tone}`}>
            <div className="flex flex-col justify-between gap-10 p-[clamp(26px,4vw,56px)]">
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <div>
                <p className={FIGURE}>{p.figure}</p>
                <p className="mt-5 max-w-[34ch] text-[clamp(1.1rem,1.6vw,1.35rem)] leading-snug font-medium">{p.text}</p>
                {p.note && <p className="mt-3 max-w-[44ch]">{p.note}</p>}
              </div>
            </div>
            <div className="flex flex-col justify-end px-6 lg:px-0 lg:pr-8">{p.art}</div>
          </article>
        </li>
      ))}
    </ol>
  );
}
