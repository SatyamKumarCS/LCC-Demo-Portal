import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import satvik from "@/assets/achievements/satvik-prasad.webp";
import sudeshhna from "@/assets/achievements/sudeshhna-behera.webp";
import jigyasu from "@/assets/results/jigyasu-kalyan.webp";
import karan from "@/assets/results/karan-chhillar.webp";
import { PageMotion } from "@/components/motion/page-motion";
import { Scene } from "@/components/motion/scene";
import { AchievementArt } from "@/components/site/achievement-art";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { RankField } from "@/components/site/rank-field";
import { FactRows } from "@/components/ui/fact-rows";
import { FILLS, type Fill } from "@/components/ui/tile";
import { achievements } from "@/content/achievements";
import { batches } from "@/content/site";

export const metadata: Metadata = {
  title: "Achievements | Learner Career Council",
  description: "Where learners from Newton School of Technology have shown up: Google, Emergent, ICPC, WorldQuant, NASA and Google Summer of Code.",
};

// Each O in the headline is one of the people behind it
const O = ({ photo, fill, top }: { photo: StaticImageData; fill: Fill; top?: boolean }) => (
  <span data-roll data-intro className={`mx-[0.02em] inline-block size-[0.74em] overflow-hidden rounded-full align-[-0.015em] ${FILLS[fill]}`}>
    <Image src={photo} alt="" sizes="200px" loading="eager" className={`size-full object-cover ${top ? "scale-125 object-top" : ""}`} />
  </span>
);

const facts = [
  ...batches.map((b) => ({ figure: `${b.rate}%`, text: `of ${b.name}, ${b.campus}, in paid internships by their second year` })),
  { figure: "12", text: "learners in Google Summer of Code" },
  { figure: "₹2.5 lakh", text: "the highest Summer of Code stipend" },
];

export default function AchievementsPage() {
  return (
    <>
      <Header />
      <main id="top" className="bg-white">
        <section className="wrap flex flex-col lg:min-h-[86svh] justify-end overflow-hidden pt-[clamp(120px,20svh,190px)] pb-14">
          <Scene run="roll">
            <h1 className="shout text-[clamp(3.3rem,14.2vw,14.6rem)]">
              <span className="sr-only">Look who showed up</span>
              <span aria-hidden className="block">L<O photo={jigyasu} fill="sky" /><O photo={karan} fill="amber" />k wh<O photo={satvik} fill="brick" top /></span>
              <span aria-hidden className="block">sh<O photo={sudeshhna} fill="brand" top />wed up</span>
            </h1>
          </Scene>
          <div className="mt-[clamp(28px,5vw,72px)] flex flex-wrap items-end justify-between gap-6">
            <p className="lead max-w-[38ch] font-medium">First internships, first contests and first tries, from the learners of Newton School of Technology.</p>
            <p className="tag">achievements</p>
          </div>
        </section>

        <section aria-label="All achievements" className="wrap pb-[clamp(72px,9vw,148px)]">
          <ul className="grid gap-x-3 gap-y-12 lg:grid-cols-2">
            {achievements.map((a) => (
              <li key={a.id} data-stagger>
                <article className="group">
                  <div className={`@container relative flex aspect-[4/5] flex-col overflow-hidden rounded-xl px-5 pt-5 sm:aspect-[5/4] sm:px-8 sm:pt-7 ${FILLS[a.fill]} ${a.fill === "white" ? "bg-paper!" : ""} ${a.fill === "deep" || a.fill === "ink" ? "text-white" : ""}`}>
                    <p className="tag self-end">{a.kind}</p>
                    <p style={{ fontSize: `min(${104 / a.figure.length}cqw, 9rem)` }} className="shout mt-3 whitespace-nowrap">{a.figure}</p>
                    <div className="mt-4 min-h-0 flex-1 origin-bottom transition-transform duration-700 ease-place group-hover:scale-[1.04]"><AchievementArt id={a.id} /></div>
                  </div>
                  <h2 className="mt-4 text-xl tracking-tight">{a.name}</h2>
                  <p className="mt-1.5 max-w-[56ch] leading-normal text-slate">{a.text.replace(/^./, (c) => c.toUpperCase())} {a.note}</p>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <RankField />

        <section data-nav="dark" className="bg-ink pb-[clamp(72px,9vw,148px)] text-white">
          <FactRows title={<>Learners<br />in numbers</>} facts={facts} />
        </section>
      </main>
      <Footer />
      <PageMotion />
    </>
  );
}
