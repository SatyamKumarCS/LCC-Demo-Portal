import Image from "next/image";
import type { CSSProperties } from "react";
import { Scene } from "@/components/motion/scene";
import { companyLogos } from "@/content/images";
import { site } from "@/content/site";

// Two rings of company marks around the LCC tile
const INNER = 6;
const ring = companyLogos.map((c, i) => {
  const inner = i < INNER;
  const count = inner ? INNER : companyLogos.length - INNER;
  return { ...c, inner, angle: ((inner ? i : i - INNER) / count) * 360 + (inner ? 20 : 0) };
});

export function Introduction() {
  return (
    <Scene run="introduction" className="relative">
      <section className="wrap grid items-center gap-x-[5vw] gap-y-12 pt-[clamp(48px,7vw,110px)] pb-[clamp(72px,9vw,150px)] lg:grid-cols-[1.02fr_1fr]">
        <div className="lg:order-2">
          <p className="hand -rotate-2">who we are</p>
          <p data-words className="statement mt-5">
            {site.name} is the placement cell of {site.college}. Companies come to us for interns, final-year engineers and apprentices. We help each learner find the right place.
          </p>
          <a href="#hire" className="mt-8 inline-flex min-h-11 items-center font-semibold underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink">See how hiring works</a>
        </div>

        <div>
          <h2 className="sr-only">Companies that hire our learners</h2>
          <div className="orbit relative mx-auto aspect-square w-full max-w-[660px] [--r-in:25cqw] [--r-out:42cqw]">
            {["inset-[25%]", "inset-[8%]"].map((r) => <span key={r} aria-hidden className={`absolute rounded-full border border-rule ${r}`} />)}
            {/* The LCC tile from the hero lands here */}
            <div data-landing className="absolute inset-0 m-auto aspect-square w-[21%]">
              <span aria-hidden className="tile-slot absolute inset-0" />
              <span data-landed className="absolute inset-0 grid place-items-center bg-brand text-[6cqw] font-bold tracking-[-0.05em] text-white">{site.short}</span>
            </div>
            <ul>
              {ring.map((c) => (
                <li key={c.name} data-orbiter style={{ "--at": `${c.angle}deg` } as CSSProperties} className={`orbiter ${c.inner ? "orbiter-in" : ""}`}>
                  <span className="grid h-[9.5cqw] w-[17cqw] place-items-center bg-white px-[1.8cqw]">
                    <Image src={c.logo} alt={c.name} sizes="120px" className="max-h-[62%] w-auto max-w-full object-contain" />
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
