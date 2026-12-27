import Image from "next/image";
import Link from "next/link";
import { MotionToggle } from "@/components/motion/motion-toggle";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ShaderCanvas } from "@/components/webgl/shader-canvas";
import { nstLogo } from "@/content/images";
import { nav, site } from "@/content/site";

const LINK = "block py-1.5 underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden pt-[clamp(40px,6vw,90px)]">
      <div className="wrap relative z-10 text-center">
        <p className="hand -rotate-2">there’s an open slot</p>
        <p data-title className="mt-4 text-[clamp(2.7rem,8vw,8.4rem)] leading-[0.95] font-semibold tracking-[-0.05em] [font-stretch:112%]">Your next hire<br />is already building</p>
        <div className="mt-8 flex justify-center"><ArrowLink href="/#enquiry">Hire from us</ArrowLink></div>
      </div>
      {/* The solids show through this gap */}
      <div aria-hidden className="relative h-[clamp(340px,52vw,640px)]">
        <div className="absolute inset-x-0 top-1/3 -z-10 h-[200vh] bg-brand-deep" />
        <div className="absolute inset-x-0 -top-10 -bottom-40"><ShaderCanvas shader="solids" /></div>
      </div>

      <div className="wrap relative pb-[clamp(12px,2.3vw,32px)]">
        <div className="grid gap-10 rounded-[28px] bg-white p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <a href={site.collegeUrl} className="inline-block"><Image src={nstLogo} alt={site.college} className="h-9 w-auto" /></a>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-slate">
              Newton School of Technology is a brand of Incanus Technologies Pvt. Ltd. It is not a
              UGC-regulated higher education institution. Degrees are managed by the partner universities.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-base tracking-normal">Explore</h2>
            <ul className="mt-2 columns-2 gap-6 lg:columns-1">
              {nav.map((n) => <li key={n.href}><Link href={n.href} className={LINK}>{n.label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="text-base tracking-normal">Go to</h2>
            <ul className="mt-2">
              <li><Link href={site.studentLoginUrl} className={LINK}>Student login</Link></li>
              <li><a href={site.reportsUrl} className={LINK}>Official reports</a></li>
              <li><a href={site.collegeUrl} className={LINK}>{site.college}</a></li>
            </ul>
            <MotionToggle className="mt-4" />
          </div>
        </div>
      </div>
    </footer>
  );
}
