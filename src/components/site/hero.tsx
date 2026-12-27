import { MotionToggle } from "@/components/motion/motion-toggle";
import { ArrowLink } from "@/components/ui/arrow-link";
import { facts, site } from "@/content/site";
import { ChangingWord } from "./changing-word";
import { TileBand } from "./tile-band";

// On wide screens the facts sit beside the band, level with its corners, so they never reach the headline
const CORNERS = [
  "lg:right-full lg:top-0 lg:pt-2.5 lg:pr-3 lg:text-right",
  "lg:left-full lg:top-0 lg:pt-2.5 lg:pl-3",
  "lg:right-full lg:bottom-0 lg:pr-3 lg:pb-2.5 lg:text-right",
  "lg:left-full lg:bottom-0 lg:pb-2.5 lg:pl-3",
];
const LINE = "absolute bg-rule";
const NODES = ["top-0 left-0", "top-0 left-full", "top-full left-0", "top-full left-full"];

export function Hero() {
  return (
    <section className="relative z-10 flex overflow-x-clip flex-col pt-[clamp(100px,13svh,150px)] pb-[72px] lg:min-h-[min(100svh,72vw,1080px)]">
      <div className="wrap grid items-end gap-x-10 gap-y-6 lg:grid-cols-[1fr_clamp(300px,27vw,400px)]">
        {/* Sized so the longest word, "apprentices", fits. On phones that word gets a line of its own. */}
        <h1 data-hero-title data-intro className="text-[calc((100vw-32px)/8.9)] whitespace-nowrap sm:text-[min(8.4vw,4.5rem)] lg:text-[min(5.7vw,12svh,5.75rem)]">
          Where companies <span className="block">meet NST <br className="sm:hidden" /><ChangingWord words={["builders", "interns", "engineers", "apprentices"]} /></span>
        </h1>
        <div data-hero-text data-intro>
          <p className="lead">
            {site.name} is the placement cell of {site.college}. We connect teams with learners in computer science and AI.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ArrowLink href="#enquiry">Start hiring</ArrowLink>
            <a href="#roles" className="py-2.5 text-[15px] font-semibold underline decoration-ink/30 underline-offset-[6px] transition-colors hover:decoration-ink">Find your first role</a>
          </div>
        </div>
      </div>

      {/* The band is as wide as the page allows, or as the height left under the headline (430px is the rest of
          the hero). In a very short window it stops shrinking and the page scrolls. */}
      <div className="wrap mt-[clamp(32px,6svh,64px)] lg:mt-auto lg:pt-9">
        <div className="relative lg:mx-auto lg:w-[clamp(660px,(100svh-430px)*11/3,100vw-2*max(11.5vw,150px))] lg:max-w-[1440px]">
          <span aria-hidden data-line="x" className={`${LINE} inset-x-[-50vw] top-0 h-px`} />
          <span aria-hidden data-line="x" className={`${LINE} inset-x-[-50vw] top-full h-px max-lg:hidden`} />
          <span aria-hidden data-line="y" className={`${LINE} top-[-28px] bottom-[-28px] left-0 w-px max-lg:hidden`} />
          <span aria-hidden data-line="y" className={`${LINE} top-[-28px] bottom-[-28px] left-full w-px max-lg:hidden`} />
          {NODES.map((n) => <span key={n} aria-hidden data-node className={`absolute z-10 size-1.5 -translate-1/2 bg-ink max-lg:hidden ${n}`} />)}
          <TileBand />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 pt-5 md:grid-cols-4 lg:contents">
            {facts.map((f, i) => (
              <li key={f.strong} data-hero-fact data-intro className={`text-[13px] leading-[1.25] lg:absolute lg:w-[max(11.5vw,150px)] ${CORNERS[i]}`}>
                <strong className="block font-semibold">{f.strong}</strong>
                <span className="text-slate">{f.rest}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <MotionToggle className="absolute bottom-3 left-1/2 -translate-x-1/2 text-slate hover:text-ink" />
    </section>
  );
}
