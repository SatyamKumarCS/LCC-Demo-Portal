import Image from "next/image";
import { Achievements } from "@/components/achievements";
import { AudienceCard } from "@/components/audience-card";
import { EnquiryForm } from "@/components/enquiry-form";
import { FeedbackReel } from "@/components/feedback-reel";
import { Header } from "@/components/header";
import { InternshipResults } from "@/components/internship-results";
import { Marquee } from "@/components/marquee";
import { Motion } from "@/components/motion";
import { Roles } from "@/components/roles";
import { SummerOfCode } from "@/components/summer-of-code";
import { aerial, campusPhotos, classrooms, collaboratePhotos, companyLogos, nstLogo } from "@/content/images";
import {
  campuses, collaborate, facts, formats, learnerPreview, nav, rolePreview, site, steps,
} from "@/content/site";

const FACT_SPOTS = [
  "left-[5%] top-[34%] rotate-2",
  "right-[4%] top-[22%] rotate-[2.5deg] [animation-duration:10s]",
  "right-[4%] top-[41%] -rotate-2 [animation-duration:12s] [animation-direction:alternate-reverse]",
];

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="glow relative overflow-hidden pt-[clamp(44px,6vw,76px)] pb-[clamp(48px,6vw,80px)]">
          <div className="wrap">
            <div className="text-center">
              <h1 data-hero-title data-intro className="text-[clamp(2.75rem,6.5vw,5.25rem)] leading-none">
                Where companies <em className="block">meet NST builders.</em>
              </h1>
              <p data-hero-text data-intro className="mx-auto mt-6 max-w-[56ch] text-[clamp(1.06rem,1.6vw,1.25rem)] leading-normal text-balance text-slate">
                {site.name} is the placement cell of {site.college}. We connect teams with learners in
                computer science and AI.
              </p>
            </div>
            <div className="mt-[clamp(32px,4vw,48px)] grid gap-4 md:grid-cols-2">
              <div data-hero-card data-intro className="grid">
                <AudienceCard
                  dark
                  label="For companies"
                  title={<>Build your <em>next team.</em></>}
                  text="Hire interns, final-year engineers or apprentices. Registering is free."
                  cta="Start hiring"
                  href="#hire"
                  tag="Learners from our batches"
                  rows={learnerPreview}
                />
              </div>
              <div data-hero-card data-intro className="grid">
                <AudienceCard
                  label="For learners"
                  title={<>Find your <em>first role.</em></>}
                  text="See the internship roles companies hire for, and the skills each one needs."
                  cta="Explore roles"
                  href="#roles"
                  tag="Roles companies hire for"
                  rows={rolePreview}
                />
              </div>
            </div>
          </div>
          {/* Floating facts: only where there is clear space beside the headline */}
          <ul className="pointer-events-none absolute inset-x-0 top-0 hidden h-[440px] min-[1400px]:block">
            {facts.map((f, i) => (
              <li
                key={f.strong}
                data-hero-fact
                data-intro
                className={`absolute flex animate-float items-center gap-2.5 rounded-full border border-line bg-white py-2.5 pr-4 pl-3.5 text-sm font-semibold whitespace-nowrap shadow-[0_14px_32px_-14px_#00245252] ${FACT_SPOTS[i]}`}
              >
                <span className={`size-2 rounded-full ring-4 ${["bg-[#06b98a] ring-[#06d6a02e]", "bg-brand ring-[#0673f926]", "bg-amber ring-[#ffb22433]"][i]}`} />
                {f.strong} <span className="font-medium text-slate">{f.rest}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="pb-[clamp(48px,6vw,80px)]">
          <h2 className="text-center text-xl tracking-tight">Companies that hire our learners</h2>
          <div className="mt-6">
            <Marquee>
              {companyLogos.map((c) => (
                <li key={c.name} className="px-6 sm:px-9">
                  <Image src={c.logo} alt={c.name} className="h-10 w-auto max-w-36 object-contain" />
                </li>
              ))}
            </Marquee>
          </div>
        </section>

        <InternshipResults />

        <section id="roles" className="band bg-brand-mist">
          <div className="wrap">
            <h2 data-title className="title">Six roles <em>learners train for.</em></h2>
            <Roles />
          </div>
        </section>

        <SummerOfCode />

        <section id="feedback" className="band">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16">
            <div>
              <h2 data-title className="title">What managers <em>say after hiring.</em></h2>
              <p className="mt-4 max-w-[36ch] text-lg text-slate">Summarised from feedback on the college’s Placements page.</p>
              <Image src={classrooms} alt="Learners working on laptops and attending talks in NST classrooms" sizes="(min-width: 1024px) 440px, 100vw" className="mt-8 w-full rounded-2xl" />
            </div>
            <FeedbackReel />
          </div>
        </section>

        <section id="achievements" className="pt-4 pb-[clamp(56px,7vw,100px)]">
          <div className="wrap">
            <h2 data-title className="title">They compete <em>with the best.</em></h2>
            <Achievements />
          </div>
        </section>

        <section id="hire" className="px-[clamp(0px,1.6vw,24px)]">
          <div className="card-dark band sm:rounded-[36px]">
            <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
              <div>
                <h2 data-title className="title">Tell us who <em>you need.</em></h2>
                <ol data-steps className="relative mt-10 grid gap-7">
                  <li role="presentation" className="absolute top-5 bottom-5 left-[21px] w-0.5 bg-white/15">
                    <span data-steps-line className="block size-full bg-brand-sky" />
                  </li>
                  {steps.map((s, i) => (
                    <li key={s} className="relative flex items-center gap-5">
                      <span data-step className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-navy">{i + 1}</span>
                      <span className="text-lg font-medium">{s}</span>
                    </li>
                  ))}
                </ol>
                <h3 className="mt-6 text-xl font-semibold">Ways to hire</h3>
                <dl className="mt-3">
                  {formats.map((f) => (
                    <div key={f.name} className="grid gap-x-6 border-t border-white/15 py-3 sm:grid-cols-[11rem_1fr]">
                      <dt className="font-semibold">{f.name}</dt>
                      <dd className="text-white/75">{f.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="lg:self-start"><EnquiryForm /></div>
            </div>
          </div>
        </section>

        <section id="collaborate" className="band">
          <div className="wrap">
            <h2 data-title className="title">Meet learners <em>before you hire.</em></h2>
            <ul className="group/row mt-10 flex flex-col gap-4 md:h-[480px] md:flex-row">
              {collaborate.map((c, i) => (
                <li key={c.title} data-reveal className="relative h-80 overflow-hidden rounded-[28px] text-white transition-[flex-grow] duration-600 ease-out md:h-auto md:flex-1 md:first:grow-[1.9] md:group-hover/row:not-hover:grow md:hover:grow-[1.9]">
                  <Image {...collaboratePhotos[i]} alt={collaboratePhotos[i].alt} sizes="(min-width: 768px) 560px, 100vw" className="absolute inset-0 size-full object-cover" />
                  <div className="absolute inset-0 bg-linear-to-t from-navy/95 via-navy/45 to-transparent to-75%" />
                  <div className="absolute inset-x-0 bottom-0 p-7 md:w-[260px] lg:w-[290px]">
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight">{c.title}</h3>
                    <p className="mt-2 text-white/85">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="campuses" className="pb-[clamp(56px,7vw,100px)]">
          <div className="wrap">
            <div data-expand className="relative overflow-hidden rounded-[28px]">
              <Image src={aerial} alt="Aerial view of a partner university campus with red-brick buildings and sports courts" sizes="(min-width: 1200px) 1120px, 100vw" className="min-h-80 w-full object-cover object-bottom md:aspect-[2/1]" />
              <div className="absolute inset-0 bg-linear-to-b from-navy/85 via-navy/30 to-transparent to-65%" />
              <h2 className="title absolute inset-x-0 top-0 p-[clamp(26px,4vw,56px)] text-white">
                Learners on <em className="text-brand-soft!">four campuses.</em>
              </h2>
            </div>
            <ul data-stagger className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
              {campuses.map(([name, city], i) => (
                <li key={name} className="leading-snug">
                  <Image src={campusPhotos[i]} alt={`${name} campus`} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-[8/5] w-full rounded-2xl object-cover" />
                  <p className="mt-3 font-semibold">{name}</p>
                  <p className="text-sm text-slate">{city}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden bg-navy pt-16 text-white">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_auto] md:gap-20">
          <div>
            <a href={site.collegeUrl} className="inline-block rounded-xl bg-white px-4 py-3"><Image src={nstLogo} alt={site.college} className="h-9 w-auto" /></a>
            <p className="mt-5 max-w-[46ch] text-sm text-white/70">
              Newton School of Technology is a brand of Incanus Technologies Pvt. Ltd. It is not a
              UGC-regulated higher education institution. Degrees are managed by the partner universities.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-base font-semibold tracking-normal">On this page</h2>
            <ul className="mt-1 grid grid-cols-2 gap-x-12">
              {nav.map((n) => <li key={n.id}><a href={`#${n.id}`} className="block py-2 text-white/80 hover:text-white">{n.label}</a></li>)}
            </ul>
          </nav>
        </div>
        <p data-wordmark className="mt-14 -mb-[0.24em] overflow-hidden text-center text-[9.4vw] leading-[1.15] font-semibold tracking-[-0.045em] whitespace-nowrap text-brand">{site.name}</p>
      </footer>
      <Motion />
    </>
  );
}
