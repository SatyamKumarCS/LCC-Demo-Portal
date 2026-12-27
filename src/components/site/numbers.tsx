import Image from "next/image";
import iima from "@/assets/results/iima.webp";
import iims from "@/assets/results/iims.webp";
import report2025 from "@/assets/results/report-2025.webp";
import report2026 from "@/assets/results/report-2026.webp";
import sorab from "@/assets/results/sorab-engineer.webp";
import { Arrow, CtaParts } from "@/components/ui/arrow-link";
import { SectionTitle } from "@/components/ui/section-title";
import { VideoButton } from "@/components/ui/video-button";
import { batches, site } from "@/content/site";

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const TOP = Math.max(...batches.map((b) => b.highest));
const TONES = [{ card: "bg-brand-deep text-white", bar: "bg-white", track: "bg-white/20" }, { card: "bg-sky", bar: "bg-ink", track: "bg-ink/12" }];

// Both batches share one scale, so the bars can be compared
function Stipend({ label, value, tone }: { label: string; value: number; tone: (typeof TONES)[number] }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-[15px]">{label}</dt>
        <dd className="text-lg font-semibold sm:text-xl">{rupees(value)}<span className="text-sm font-medium"> a month</span></dd>
      </div>
      <div aria-hidden className={`mt-2 h-3 rounded-r ${tone.track}`}><div data-grow className={`h-full rounded-r ${tone.bar}`} style={{ width: `${(value / TOP) * 100}%` }} /></div>
    </div>
  );
}

const reports = [
  {
    year: "2026", cover: report2026, tone: "bg-brand-soft",
    text: "98.3% of the Batch of 2024-2028, ADYPU Pune secured internships by their second year.",
    auditor: "Sorab S. Engineer & Co.", role: "Placement auditor for multiple IIMs",
    marks: [{ src: sorab, alt: "Sorab S. Engineer & Co., Chartered Accountants" }, { src: iims, alt: "IIM Nagpur, SIBM Pune and IIMU" }],
  },
  {
    year: "2025", cover: report2025, tone: "bg-white",
    text: "93% of the Batch 2023-2027, RU, Sonipat secured internships by their second year.",
    auditor: "B2K Analytics", role: "IIM Ahmedabad’s placement auditors",
    marks: [{ src: iima, alt: "IIM Ahmedabad" }],
  },
];

export function Numbers() {
  return (
    <section className="band wrap">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionTitle label="the numbers">Two batches,<br />both audited</SectionTitle>
        <VideoButton src={site.learnerVideoUrl} label="Hear it from our learners" className="cta"><CtaParts>Hear it from our learners</CtaParts></VideoButton>
      </div>

      <div className="mt-[clamp(36px,5vw,72px)] grid gap-3 lg:grid-cols-2">
        {batches.map((b, i) => (
          <article key={b.name} className={`flex flex-col justify-between gap-12 rounded-[28px] p-6 sm:p-9 ${TONES[i].card}`}>
            <div className="flex items-start justify-between gap-6">
              <h3 className="text-lg leading-snug font-semibold sm:text-xl">{b.name}<span className="block font-medium">{b.campus}</span></h3>
              {b.note && <p className="text-right text-[15px] leading-snug">{b.note.split(". ").map((n) => <span key={n} className="block">{n.replace(".", "")}</span>)}</p>}
            </div>
            <div>
              <p className="text-[clamp(4.5rem,11vw,10.5rem)] leading-[0.85] font-semibold tracking-[-0.065em]">
                <span data-count-from="0" data-count-to={b.rate}>{b.rate}</span>%
              </p>
              <p className="mt-4 text-lg">in paid internships by their second year</p>
              <dl className="mt-9 grid gap-5">
                <Stipend label="Highest stipend" value={b.highest} tone={TONES[i]} />
                <Stipend label="Average stipend" value={b.average} tone={TONES[i]} />
              </dl>
            </div>
          </article>
        ))}
        {reports.map((r) => (
          <article key={r.year} className={`grid gap-x-7 gap-y-6 rounded-[28px] p-6 sm:grid-cols-[150px_1fr] sm:p-9 ${r.tone}`}>
            <Image src={r.cover} alt="" sizes="200px" className="h-auto w-[150px] self-center" />
            <div className="flex flex-col items-start gap-4">
              <h3 className="text-xl font-semibold tracking-tight">Internship report {r.year}</h3>
              <p className="leading-normal">{r.text}</p>
              <a href={site.reportsUrl} aria-label={`View official report ${r.year} on the college website`} className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink">View official report <Arrow className="size-3" /></a>
            </div>
            <div className="guide-t flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5 sm:col-span-2">
              <p className="text-[15px] leading-snug">Certified by <strong className="font-semibold">{r.auditor}</strong><span className="block text-slate">{r.role}</span></p>
              <div className="flex flex-wrap items-center gap-4">{r.marks.map((m) => <Image key={m.alt} src={m.src} alt={m.alt} sizes="220px" className="h-7 w-auto" />)}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
