import Image from "next/image";
import { Scene } from "@/components/motion/scene";
import { ShaderCanvas } from "@/components/webgl/shader-canvas";
import { classrooms, portraits } from "@/content/images";
import { interns } from "@/content/site";

// Chips sit in four loose columns around the figure on wide screens: [left %, top %]
const COLUMNS = [1.5, 15.5, 70, 84.5];
const NUDGE = [0, 3, -1.5, 2, -2.5, 1];
const spot = (i: number) => {
  if (i === 24) return { left: "43%", top: "88%" };
  const column = i % 4;
  const row = Math.floor(i / 4);
  const inner = column === 1 || column === 2;
  return { left: `${COLUMNS[column] + NUDGE[(i * 5) % 6] * 0.45}%`, top: `${12.5 + row * 13.6 + (inner ? 6 : 0) + NUDGE[(i * 7) % 6] * 0.5}%` };
};

export function Results() {
  return (
    <Scene run="results" className="motion-safe:lg:h-[300svh]">
      <section id="results" data-nav="dark" className="h-full -scroll-mt-24">
        <div className="top-0 overflow-hidden motion-safe:lg:sticky motion-safe:lg:h-svh lg:min-h-[720px]">
          <div data-stage className="relative flex size-full flex-col items-center justify-center bg-ink bg-cover py-24 text-white lg:min-h-[720px]">
            <ShaderCanvas shader="halftone" pixel={3} image={classrooms.src} />
            <h2 className="relative flex items-center text-center text-[clamp(4.2rem,15vw,8rem)] leading-none font-semibold tracking-[-0.06em] lg:text-[clamp(6rem,11.5vw,11rem)]">
              <span data-bracket="left" aria-hidden className="font-light">(</span>
              <span data-figure className="px-[0.06em]">98.3%</span>
              <span data-bracket="right" aria-hidden className="font-light">)</span>
            </h2>
            <p data-claim className="lead relative mt-5 max-w-[30ch] px-4 text-center text-balance">
              of a 300+ learner batch has already secured paid internships in their second year
            </p>
            <ul aria-label="Learners and where they interned" className="relative mt-12 flex flex-wrap justify-center gap-2 px-4 lg:absolute lg:inset-0 lg:m-0 lg:block lg:p-0">
              {interns.map(([name, company], i) => (
                <li key={name} style={spot(i)} className="flex items-center gap-2.5 rounded-full bg-white py-1 pr-4 pl-1 text-ink max-lg:nth-[n+13]:hidden lg:absolute" data-chip>
                  <Image src={portraits[name]} alt="" sizes="44px" className="size-9 rounded-full object-cover lg:size-10" />
                  <span className="text-[13px] leading-[1.2] whitespace-nowrap">
                    <span className="block font-semibold">{name}</span>
                    <span className="text-slate">{company}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Scene>
  );
}
