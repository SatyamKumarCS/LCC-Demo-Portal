// Mirrors the internship-results section on the Newton School of Technology home page,
// so sizes and colours here are that page's exact values, not this site's theme.
import Image from "next/image";
import aiRoles from "@/assets/results/ai-roles.avif";
import arrow from "@/assets/results/arrow.svg";
import businessWire from "@/assets/results/business-wire.webp";
import emergentInterns from "@/assets/results/emergent-interns.webp";
import emergent from "@/assets/results/emergent.webp";
import globe from "@/assets/results/globe.svg";
import googleG from "@/assets/results/google-g.svg";
import google from "@/assets/results/google.svg";
import playIcon from "@/assets/results/play.webp";
import iima from "@/assets/results/iima.webp";
import iimsMobile from "@/assets/results/iims-mobile.webp";
import iims from "@/assets/results/iims.webp";
import jigyasu from "@/assets/results/jigyasu-kalyan.webp";
import karan from "@/assets/results/karan-chhillar.webp";
import report2025Mobile from "@/assets/results/report-2025-mobile.webp";
import report2025 from "@/assets/results/report-2025.webp";
import report2026 from "@/assets/results/report-2026.webp";
import search from "@/assets/results/search.svg";
import secondYear from "@/assets/results/second-year.avif";
import sorab from "@/assets/results/sorab-engineer.webp";
import startup from "@/assets/results/startup.svg";
import { VideoButton } from "@/components/video-button";
import { portraits } from "@/content/images";
import { batches, internRowThree, interns, site } from "@/content/site";

const BLUE = "bg-[linear-gradient(#2989ff,#004599)]";
const ORANGE = "bg-[linear-gradient(#f59700,#d97b00)]";

function InternRow({ list, reverse }: { list: typeof interns; reverse?: boolean }) {
  const chips = list.map(([name, company]) => (
    <li key={name} className="mr-3 flex shrink-0 items-center gap-3 rounded-[12px] border border-[#e1e5ea] bg-white px-4 py-2">
      <Image src={portraits[name]} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-[13.3px] leading-[143%] font-semibold tracking-[0.02px] lg:text-[14px]">{name}</span>
        <span className="text-[11.4px] leading-[152%] font-medium tracking-[0.1px] text-[#5b6271] lg:text-[12px]">{company}</span>
      </span>
    </li>
  ));
  return (
    <div
      className="flex w-max animate-drift [animation-duration:300s] hover:[animation-play-state:paused]"
      style={reverse ? { animationDirection: "reverse" } : undefined}
    >
      <ul className="flex shrink-0">{chips}</ul>
      <ul className="flex shrink-0" aria-hidden>{chips}</ul>
    </div>
  );
}

function Figure({ label, value, tone, className = "" }: { label: string; value: string; tone: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-[9px] p-4 max-lg:pr-1 ${className}`}>
      <dt className="text-[11.4px] leading-[120%] font-medium tracking-[0.4px] text-[#5b6271] lg:text-[12px]">{label}</dt>
      <dd className={`w-max bg-clip-text text-[length:min(19.1px,4.9vw)] leading-[121%] font-semibold tracking-[0.1px] whitespace-nowrap text-transparent lg:text-[20px] ${tone}`}>{value}</dd>
    </div>
  );
}

function BatchCard({ batch, tone, badge }: { batch: (typeof batches)[number]; tone: string; badge?: boolean }) {
  return (
    <div className="flex w-full flex-col items-center lg:block">
      <div className="mb-6 flex w-full items-center justify-center gap-3 lg:hidden">
        <span className="h-px w-[37px] bg-[#e1e5ea]" />
        <h3 className="text-[10.5px] leading-[112%] font-semibold tracking-[2px] whitespace-nowrap text-[#5b6271] uppercase">{batch.name}</h3>
        <span className="h-px w-[37px] bg-[#e1e5ea]" />
      </div>
      <div className="relative w-full rounded-[12px] border border-[#e1e5ea] bg-white shadow-[0_2px_24px_rgba(43,48,59,0.08)]">
        <div className="absolute inset-x-0 -top-5 hidden items-end justify-center lg:flex">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="#6138d3" className="-mr-px block shrink-0" aria-hidden><path d="M16 16H0C8.83656 16 16 8.83656 16 0V16Z" /></svg>
          <h3 className="-mr-px flex h-5 items-center rounded-t-[12px] bg-[#6138d3] pr-7 pl-6 text-[11px] leading-3 font-semibold tracking-[2px] whitespace-nowrap text-white uppercase">{batch.name}</h3>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="#6138d3" className="block shrink-0" aria-hidden><path d="M0 16H16C7.16344 16 0 8.83656 0 0V16Z" /></svg>
        </div>
        {badge && <Image src={aiRoles} alt="30% in AI roles" className="absolute inset-x-0 -top-4 mx-auto h-4 w-auto lg:hidden" />}
        <dl className="grid grid-cols-2">
          <Figure label="Paid internships in their 2nd year" value={batch.rate} tone={tone} className="col-span-2 border-b border-[#e1e5ea]" />
          <Figure label="Highest Stipend" value={`${batch.highest}/mo`} tone={tone} className="border-r border-[#e1e5ea]" />
          <Figure label="Average Stipend" value={`${batch.average}/mo`} tone={tone} />
        </dl>
      </div>
    </div>
  );
}

function ReportLink({ year, className }: { year: string; className: string }) {
  return (
    <a
      href={site.reportsUrl}
      aria-label={`View Official Report ${year} on the college website`}
      className={`flex h-11 items-center justify-center gap-1 rounded-lg border border-[#e1e5ea] bg-white text-[15px] leading-[1.5] font-semibold tracking-[0.06px] transition-colors hover:bg-[#f6f7f9] lg:h-12 lg:border-[1.5px] lg:text-[16px] ${className}`}
    >
      View Official Report <Image src={arrow} alt="" className="size-5" />
    </a>
  );
}

function Report2026() {
  return (
    <article className="w-full">
      <p className="inline-block rounded-t-[16px] bg-[#0673f9] px-6 pt-2 pb-[30px] text-[11px] leading-3 font-semibold tracking-[2px] text-white uppercase">New Report of 2026</p>
      <div className="relative -mt-[22px] w-full overflow-hidden rounded-[20px] border border-[#e1e5ea] bg-white lg:flex lg:items-stretch lg:justify-between lg:gap-6 lg:bg-[linear-gradient(90deg,#ffffff_0%,#e5f1ff_40%,#c2ddff_100%)] lg:pl-[240px]">
        <div className="absolute inset-y-0 right-[280px] hidden w-[380px] bg-[linear-gradient(to_right,#d3e5fb_1px,transparent_1px),linear-gradient(to_bottom,#d3e5fb_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:linear-gradient(to_left,#000,transparent)] opacity-60 lg:block" />
        <Image src={report2026} alt="" className="pointer-events-none absolute top-[11px] right-0 h-auto w-[min(145px,calc(100%_-_232px))] lg:top-[17px] lg:right-auto lg:left-0 lg:h-[158px] lg:w-auto" />
        <div className="relative lg:flex lg:flex-col lg:items-start lg:justify-center lg:gap-4 lg:py-6">
          <h3 className="hidden text-[14px] leading-4 font-semibold tracking-[1.6px] text-[#0673f9] uppercase lg:block">Internship Report 2026</h3>
          <p className="max-w-[250px] px-5 pt-[18px] pb-4 text-[18px] leading-7 font-semibold tracking-[0.06px] lg:max-w-none lg:p-0 lg:text-[20px]">
            <span className="max-lg:text-[#0673f9]">98.3%</span> of the Batch of 2024-2028, ADYPU Pune secured internships by their second year.
          </p>
          <div className="px-5 pb-4 lg:p-0"><ReportLink year="2026" className="lg:px-5" /></div>
        </div>
        <div className="relative flex flex-col items-center gap-2 bg-[#e5f1ff] px-5 py-[18px] lg:w-[300px] lg:shrink-0 lg:justify-center lg:gap-1 lg:bg-[#c2ddff] lg:px-[18px] lg:py-4">
          <div className="flex w-full items-center gap-2 lg:w-[264px] lg:flex-col lg:gap-[10px]">
            <p className="shrink-0 text-[14px] leading-[22px] font-medium tracking-[0.1px] text-[#5b6271] lg:text-[#16191d]">Certified by:</p>
            <Image src={sorab} alt="Sorab S. Engineer & Co., Chartered Accountants" className="h-auto w-full max-w-[230px] min-w-0 lg:h-[31px] lg:w-auto lg:max-w-full" />
          </div>
          <p className="w-full text-center text-[14px] leading-[22px] font-semibold tracking-[0.4px] lg:mt-1.5 lg:tracking-[0.016px]">(Placement Auditor for Multiple IIMs)</p>
          <Image src={iimsMobile} alt="IIM Nagpur, SIBM Pune and IIMU" className="h-8 w-auto lg:hidden" />
          <Image src={iims} alt="IIM Nagpur, SIBM Pune and IIMU" className="hidden h-8 w-auto lg:block" />
        </div>
      </div>
    </article>
  );
}

function Report2025() {
  return (
    <article className="relative w-full overflow-hidden rounded-[20px] border border-[#e1e5ea] bg-white lg:flex lg:min-h-[168px] lg:items-stretch lg:pl-[240px]">
      <span className="absolute top-[28px] left-[55px] hidden size-[132px] rounded-full bg-[#fff1e5] blur-[40px] lg:block" />
      <div className="relative px-5 pt-5 lg:absolute lg:bottom-[-5.5px] lg:left-[-1px] lg:p-0">
        <Image src={report2025Mobile} alt="" className="h-[49px] w-[72px] lg:hidden" />
        <Image src={report2025} alt="" className="hidden h-[153px] w-[216px] lg:block" />
        <span className="absolute bottom-0 left-5 h-[14px] w-[75px] bg-[linear-gradient(rgba(255,255,255,0),#ffffff)] lg:hidden" />
      </div>
      <div className="relative flex flex-col lg:min-w-0 lg:flex-1 lg:items-start lg:justify-center lg:gap-4 lg:py-[23px] lg:pr-6">
        <div className="flex flex-col gap-2 px-5 py-3 lg:gap-3 lg:p-0">
          <h3 className="text-[11px] leading-[16.5px] font-semibold tracking-[1.4px] text-[#de5a02] uppercase lg:text-[14px] lg:leading-4 lg:tracking-[1.6px]"><span className="lg:hidden">Released: </span>Internship Report 2025</h3>
          <p className="text-[19px] leading-[25px] font-semibold lg:text-[20px] lg:leading-7">93% of the Batch 2023-2027, RU, Sonipat secured internships by their second year.</p>
        </div>
        <div className="px-5 pb-4 lg:p-0"><ReportLink year="2025" className="lg:gap-2 lg:pr-[14.5px] lg:pl-[18.5px]" /></div>
      </div>
      <div className="relative grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 bg-[#d9fced] px-5 py-[18px] text-[#007a51] lg:w-[300px] lg:shrink-0 lg:grid-cols-[auto_1fr] lg:content-center lg:gap-x-0 lg:gap-y-3 lg:py-3 lg:pr-8 lg:pl-[66px]">
        <p className="col-start-1 row-start-1 text-[15px] whitespace-nowrap leading-[22px] font-semibold tracking-[0.06px] lg:col-span-2 lg:row-start-2 lg:text-[16px] lg:leading-[26px]">Certified by B2K Analytics</p>
        <p className="col-start-1 row-start-2 text-[12px] leading-[18px] lg:col-start-2 lg:row-start-1 lg:self-end lg:text-right lg:text-[14px] lg:leading-[22px]"><span className="font-semibold">IIM Ahmedabad’s</span> <span className="font-medium lg:block lg:tracking-[0.1px]">Placement Auditors</span></p>
        <Image src={iima} alt="IIM Ahmedabad" className="col-start-2 row-span-2 row-start-1 h-11 w-auto lg:col-start-1 lg:row-span-1 lg:h-[50px]" />
      </div>
    </article>
  );
}

// Six overlapping rings behind the Google card: [phone, desktop] positions
const RINGS = [
  "bottom-[51.16px] left-[calc(50%-240px)] lg:top-[-225px] lg:right-[343px]",
  "bottom-[51.16px] left-[calc(50%-20px)] lg:top-[-225px] lg:right-[-57px]",
  "bottom-[-88.84px] left-[calc(50%-240px)] lg:top-[-67px] lg:right-[343px]",
  "bottom-[-88.84px] left-[calc(50%-20px)] lg:top-[-67px] lg:right-[-57px]",
  "bottom-[-228.84px] left-[calc(50%-240px)] lg:top-[74px] lg:right-[343px]",
  "bottom-[-228.84px] left-[calc(50%-20px)] lg:top-[74px] lg:right-[-57px]",
];

const BADGES = [
  { name: "Jigyasu Kalyan", photo: jigyasu, spot: "rotate-[-4.61deg] bottom-[130.6px] left-[calc(50%-75.58px)] max-[359px]:left-[calc(50%-66.42px)] lg:top-[151.51px] lg:right-[365.84px]" },
  { name: "Karan Chhillar", photo: karan, spot: "rotate-[3.66deg] bottom-[129.6px] left-[calc(50%+70.1px)] max-[359px]:left-[calc(50%+61.61px)] lg:top-[149.79px] lg:right-[140.64px]" },
];

const GOOGLE_LETTERS = [["G", "#2981fa"], ["o", "#fb4735"], ["o", "#fbc712"], ["g", "#3887fb"], ["l", "#3ab96f"], ["e", "#f94836"]];

function GoogleCard() {
  return (
    <article className="relative my-3 w-full overflow-hidden rounded-[12px] bg-[#f4f4f2] px-5 pt-5 pb-[259px] lg:my-2 lg:min-h-[341px] lg:p-8">
      {RINGS.map((r) => <span key={r} className={`absolute size-[280px] rounded-full border-[0.7px] border-[#e1e5ea] lg:bottom-auto lg:left-auto lg:size-[400px] lg:border ${r}`} />)}
      {BADGES.map((b) => (
        <div key={b.name} className={`absolute flex w-[228.894px] -translate-x-1/2 translate-y-1/2 scale-[0.66] flex-col items-center max-[359px]:scale-[0.58] lg:bottom-auto lg:left-auto lg:translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 ${b.spot}`}>
          <div data-badge className="flex w-full flex-col items-center">
          <div className="h-[34.659px] w-[21.662px] bg-[#0075f0]" />
          <div className="h-[10.831px] w-[32.493px] rounded-[2.166px] bg-[#949ba2]" />
          <div className="relative h-[280.161px] w-full overflow-hidden rounded-[11.553px] border-[1.008px] border-[#e1e5ea] bg-white">
            <div className="absolute top-[7.66px] left-[7.66px] flex w-[211.565px] items-center justify-between">
              <Image src={googleG} alt="" className="size-[17.33px]" />
              <span className="text-[10.109px] leading-[11.553px] font-semibold tracking-[1.1553px] uppercase">Intern</span>
            </div>
            <Image src={b.photo} alt={`${b.name}, learner and Google intern`} className="absolute top-[33.65px] left-[7.66px] h-[184.849px] w-[211.565px] max-w-none rounded-[14.441px] object-cover" />
            <div className="absolute top-[227.16px] left-[7.65px] flex flex-col gap-[4.332px] whitespace-nowrap">
              <p className="text-[12.997px] leading-[20.218px] font-semibold">{b.name}</p>
              <p className="text-[8.665px] leading-[12.997px] font-medium tracking-[0.0722px]">NST | Batch of 2023</p>
            </div>
            <div className="absolute top-[273.38px] left-[-1.01px] flex h-[5.777px] w-[228.894px] *:flex-1">
              <span className="bg-[#1f87fc]" /><span className="bg-[#fe2b27]" /><span className="bg-[#ffba00]" /><span className="bg-[#00a946]" />
            </div>
          </div>
          </div>
        </div>
      ))}
      <div className="relative flex w-full max-w-[320px] flex-col gap-4 lg:w-[652px] lg:max-w-[calc(100%-476px)]">
        <div className="flex w-full flex-col gap-3.5 lg:max-w-[567px] lg:gap-5">
          <Image src={google} alt="Google" className="m-[2.583px] h-[24.703px] w-[78.792px]" />
          <div className="flex w-full flex-col gap-2">
            <p className="flex h-[34px] w-full items-center gap-3 rounded-full border border-[#e1e5ea] bg-white px-2 lg:h-auto lg:px-3 lg:py-2.5">
              <Image src={search} alt="" className="size-4 shrink-0 lg:size-7" />
              <span className="text-[14px] leading-8 font-medium tracking-[0.1px] text-[#2b2e31] lg:text-[20px]">Learners at Google</span>
            </p>
            <p className="pl-3.5 text-[14px] leading-[22px] font-medium tracking-[0.1px] text-[#2b2e31]">2 Results (0.21 seconds)</p>
          </div>
        </div>
        <h3 className="font-wide text-[length:min(14px,calc((100vw-72px)*0.0491))] leading-6 font-bold whitespace-nowrap [font-stretch:125%] lg:text-[length:min(28px,calc((100vw-590px)*0.04956))] lg:leading-[1.5]">
          Two learners take a big leap towards<br />becoming Nooglers by securing<br />
          <span aria-hidden>{GOOGLE_LETTERS.map(([letter, color], i) => <span key={i} style={{ color }}>{letter}</span>)}</span>
          <span className="sr-only">Google</span>
          <span className="whitespace-pre text-[#6138d3]">{"  Internships."}</span>
        </h3>
      </div>
    </article>
  );
}

function EmergentCard() {
  const pills = [[startup, "Country’s fastest-growing AI startup"], [globe, "5M+ users across 190+ countries"]] as const;
  return (
    <article className="w-full overflow-hidden rounded-[16px] border border-[#e1e5ea] shadow-[0_9px_10px_rgba(0,0,0,0.02),0_36px_18px_rgba(0,0,0,0.01),0_81px_24.5px_rgba(0,0,0,0.01)] lg:rounded-[20px] lg:shadow-none">
      <div className="relative overflow-hidden bg-[radial-gradient(69.32%_69.32%_at_50%_50%,#ffe4ad_0%,#ffd2ba_100%)] px-4 pt-[15px] pb-4 lg:h-[91px] lg:pt-[23px] lg:pr-0 lg:pb-6 lg:pl-6">
        <Image src={emergentInterns} alt="Learners who interned at Emergent" className="pointer-events-none absolute bottom-0 left-[calc(50%+105px)] h-[85px] w-[179px] max-w-none -translate-x-1/2 lg:top-[-8px] lg:bottom-auto lg:left-[calc(50%+137.43px)] lg:h-[125.5px] lg:w-[264px] lg:max-[1200px]:hidden" />
        <div className="relative flex flex-col gap-3 lg:static">
          <h3 className="flex flex-col gap-1 lg:relative lg:flex-row lg:items-center lg:gap-4">
            <span className="text-[32px] leading-8 font-semibold text-[#d17300] lg:text-[44px] lg:leading-[44px] lg:font-bold">11</span>{" "}
            <span className="text-[16px] leading-5 font-semibold tracking-[0.1px] lg:text-[20px] lg:leading-[26px]">
              Learners secured internships<br className="lg:hidden" /> at{" "}
              <Image src={emergent} alt="Emergent" className="inline-block h-4 w-auto align-[-4px] lg:ml-0.5 lg:h-5 lg:align-[-5px]" />
            </span>
          </h3>
          <ul className="relative flex flex-col items-start gap-2 lg:absolute lg:top-[10px] lg:right-0 lg:items-end lg:gap-[4.7px]">
            {pills.map(([icon, text]) => (
              <li key={text} className="flex items-center rounded-[6px] border border-[#ffb286] bg-white px-[6.9px] py-[3px] lg:rounded-l-full lg:rounded-r-none lg:border-[1.13px] lg:border-r-0 lg:border-[#e1e5ea] lg:px-[7.9px] lg:py-[4.52px]">
                <Image src={icon} alt="" className="hidden size-[18.07px] shrink-0 lg:block" />
                <span className="text-[10px] leading-[17.8px] font-medium tracking-[0.1px] whitespace-nowrap text-[#5b6271] lg:px-[4.52px] lg:text-[13.55px] lg:leading-[20.33px]">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2.5 bg-white px-4 pt-3 pb-[11px] lg:flex-row lg:items-start lg:justify-between lg:gap-6 lg:px-6 lg:pt-4 lg:pb-[15px]">
        <p className="text-[12px] leading-[18px] font-medium tracking-[0.1px] lg:min-w-0 lg:text-[14px] lg:leading-[22px]">
          <Image src={emergent} alt="Emergent" className="mr-1 inline-block h-3 w-auto align-[-2px] lg:h-3.5" />
          reaches $100M ARR in 8 months,<br className="lg:hidden" /> becoming one of the fastest-growing vibe-coding platforms in the country
        </p>
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="text-[11px] leading-3 font-semibold tracking-[2px] whitespace-nowrap text-[#5b6271] uppercase lg:text-[#de5a02]">Featured in:</span>
          <Image src={businessWire} alt="Business Wire" className="h-5 w-[100px]" />
        </div>
      </div>
    </article>
  );
}

export function InternshipResults() {
  const byName = new Map(interns);
  const rowThree = internRowThree.map((n): (typeof interns)[number] => [n, byName.get(n)!]);
  return (
    <section id="results" className="w-full bg-[linear-gradient(#ffe9bc,#fffaf1)] text-[#16191d]">
      <h2 className="sr-only">Internship results</h2>
      <div className="mx-auto flex w-full max-w-[1232px] flex-col items-center gap-[26px] px-4 py-[60px]">
        <div className="flex w-full flex-col gap-6 rounded-[20px] border border-[#e1e5ea] bg-white py-5 max-lg:[border-top:4px_solid_#0673f9] lg:gap-8">
          <div className="grid grid-cols-1 gap-3 px-5 lg:grid-cols-2">
            <Image src={secondYear} alt="2nd year running" className="mx-auto h-7 w-auto lg:hidden" />
            <div className="flex flex-col items-center gap-2 py-3 lg:items-start">
              <p className="text-[53.4px] leading-[102%] font-extrabold tracking-[-2px] text-[#0673f9] lg:text-[56px]"><span data-count-from="0" data-count-to="98.3">98.3</span>%</p>
              <p className="text-center text-[15.3px] leading-[116%] font-semibold tracking-[0.1px] lg:max-w-[480px] lg:text-left lg:text-[20px]">of a 300+ learner batch has already secured paid internships in their second year — again!</p>
            </div>
            <div className="flex flex-col gap-3 overflow-hidden rounded-[12px] bg-[#f6f7f9] p-3">
              <h3 className="text-[10.5px] leading-[98%] font-semibold tracking-[2px] text-[#5b6271] uppercase lg:text-[11px]">Batch Momentum</h3>
              <ul className="flex flex-col gap-2.5">
                {batches.map((b, i) => (
                  <li key={b.name} className="flex items-start justify-between gap-3 not-first:border-t not-first:border-[#e1e5ea] not-first:pt-2.5">
                    <span className="text-[12.4px] leading-[133%] font-semibold max-lg:max-w-[16ch] lg:text-[13px]">{b.name}</span>
                    <span className="flex shrink-0 flex-col items-end gap-1 font-semibold">
                      <span className="text-[13.3px] leading-[154%] text-[#0673f9] lg:text-[14px]">{b.rate} Paid Internships</span>
                      {i === 0 && <span className="text-[11.4px] leading-[143%] text-[#00875a] lg:text-[12px]">• Live Tracking</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-9">
            <div className="relative flex flex-col gap-3 overflow-hidden">
              <InternRow list={interns} />
              <InternRow list={interns} reverse />
              <InternRow list={rowThree} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[86px] bg-[linear-gradient(rgba(255,255,255,0),#ffffff)]" />
            </div>
            <div className="grid grid-cols-1 gap-3 px-5 lg:grid-cols-2">
              <BatchCard batch={batches[0]} tone={BLUE} badge />
              <BatchCard batch={batches[1]} tone={ORANGE} />
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 px-5 lg:flex-row lg:items-center">
            <VideoButton src={site.learnerVideoUrl} label="Hear it from our learners" className="order-2 flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#0b0c0e] py-[9px] lg:order-1 lg:min-w-0 lg:flex-1">
              <Image src={playIcon} alt="" className="size-[18px] shrink-0" />
              <span className="text-[13.3px] leading-[154%] font-semibold tracking-[0.4px] text-white lg:text-[14px]">Hear it from our learners</span>
            </VideoButton>
            <a href="#hire" className="order-1 w-full rounded-[4px] bg-[#0673f9] px-[15px] py-2 text-center text-[15.3px] leading-[154%] font-semibold tracking-[0.06px] text-white transition-colors hover:bg-[#005ed1] lg:order-2 lg:min-w-0 lg:flex-1 lg:rounded-[2px] lg:text-[16px]">Hire from us</a>
          </div>
        </div>
        <div className="flex w-full flex-col items-center gap-3 lg:gap-4">
          <Report2026 />
          <Report2025 />
          <GoogleCard />
          <EmergentCard />
        </div>
      </div>
    </section>
  );
}
