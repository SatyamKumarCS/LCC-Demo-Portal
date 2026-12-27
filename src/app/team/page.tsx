import type { Metadata } from "next";
import { PageMotion } from "@/components/motion/page-motion";
import { Scene } from "@/components/motion/scene";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { TeamWall } from "@/components/site/team-wall";
import { FactRows } from "@/components/ui/fact-rows";
import { PersonSprite, PersonUse } from "@/components/ui/person";
import { Tile } from "@/components/ui/tile";
import { domains, sampleTeam, slug, team } from "@/content/team";

export const metadata: Metadata = {
  title: "Team | Learner Career Council",
  description: "The people who bring learners and companies together at Newton School of Technology.",
  robots: sampleTeam ? { index: false } : undefined,
};

const facts = [
  { figure: String(team.length), text: "people on the council" },
  { figure: String(domains.length), text: "domains, from placements to design" },
  { figure: String(new Set(team.map((m) => m.campus)).size), text: "campuses with someone to talk to" },
];

export default function TeamPage() {
  return (
    <>
      <PersonSprite people={team.map((m) => ({ id: slug(m.name), look: m.look }))} />
      <Header />
      <main id="top">
        <section data-nav="dark" className="bg-ink pb-[clamp(72px,9vw,148px)] text-white">
          <div className="wrap pt-[clamp(120px,19svh,190px)] text-center">
            <h1 data-title className="shout text-[clamp(2.9rem,10vw,10.5rem)]">The people<br />behind the yes</h1>
            <p className="lead mx-auto mt-6 max-w-[40ch] font-medium">We bring learners and companies to the same table, and stay until it works.</p>
          </div>
          <div aria-hidden className="wrap mt-[clamp(36px,6vw,80px)] flex justify-between pb-3 font-semibold"><span>The</span><span>LCC</span><span>Team</span></div>
          <div className="wrap">
            <Scene run="lineup" className="lineup relative overflow-hidden rounded-xl bg-sky">
              <Tile shape="circle" fill="amber" className="absolute! top-[7%] left-1/2 h-[125%] -translate-x-1/2" />
              <div role="img" aria-label="A drawing of the whole team standing together" className="lineup-people">
                {team.map((m) => (
                  <span key={m.name} data-stand className="lineup-person">
                    <PersonUse id={slug(m.name)} className="w-full" />
                    <span className="lineup-name">{m.name}</span>
                  </span>
                ))}
              </div>
            </Scene>
          </div>
          <div className="mt-[clamp(56px,7vw,112px)]"><FactRows title={<>LCC<br />in numbers</>} facts={facts} /></div>

          <Scene run="statement" className="relative overflow-hidden">
            <span aria-hidden data-float="90" className="absolute top-[12%] left-[5%] w-[clamp(54px,9vw,140px)]"><Tile shape="leaf" fill="brick" /></span>
            <div className="wrap py-[clamp(110px,17vw,270px)]">
              <p data-words className="mx-auto max-w-[24ch] text-center text-[clamp(1.75rem,4.1vw,4rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-balance">
                We stand between learners who build and companies that hire. We read the brief, prepare the learner and stay on the call until the right two meet.
              </p>
            </div>
            <span aria-hidden data-float="150" className="absolute top-[16%] right-[5%] w-[clamp(54px,9vw,140px)]"><Tile shape="quarter" fill="brand" /></span>
            <span aria-hidden data-float="220" className="absolute bottom-[12%] left-[11%] w-[clamp(48px,7vw,110px)]"><Tile shape="arch" fill="amber" /></span>
            <span aria-hidden data-float="110" className="absolute right-[13%] bottom-[8%] w-[clamp(40px,6vw,96px)]"><Tile shape="circle" fill="sky" /></span>
          </Scene>
        </section>

        <section className="bg-white py-[clamp(72px,9vw,148px)]">
          <TeamWall />
        </section>
      </main>
      <Footer />
      <PageMotion />
    </>
  );
}
