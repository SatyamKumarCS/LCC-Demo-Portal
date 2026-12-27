import Image from "next/image";
import logo from "@/assets/gsoc/gsoc-logo.avif";
import { SectionTitle } from "@/components/ui/section-title";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import { VideoButton } from "@/components/ui/video-button";
import { gsocLearners, gsocPosters } from "@/content/images";
import { gsocVideos } from "@/content/site";

const FRAMES: [Shape, Fill][] = [["arch", "amber"], ["square", "sky"], ["circle", "brick"], ["leaf", "brand"], ["square", "amber"], ["arch", "sky"]];
const TABS = ["bg-brand-deep text-white", "bg-sky", "bg-amber", "bg-brick", "bg-ink text-white"];

export function SummerOfCode() {
  return (
    <section id="gsoc" className="band bg-white">
      <div className="wrap">
        <div className="grid items-end gap-x-[5vw] gap-y-8 lg:grid-cols-2">
          <SectionTitle label="open source, paid">One summer,<br />twelve learners</SectionTitle>
          <div className="lg:justify-self-end">
            <Image src={logo} alt="Google Summer of Code" className="h-9 w-auto" />
            <p className="lead mt-5 max-w-[40ch]">12 learners secured internships through Google Summer of Code, each earning a stipend of up to <strong className="font-semibold">₹2.5 lakh</strong>.</p>
          </div>
        </div>

        <ul data-stagger className="mt-[clamp(36px,5vw,72px)] grid grid-cols-3 border-t border-l border-rule sm:grid-cols-4 lg:grid-cols-6">
          {gsocLearners.map((l, i) => {
            const [shape, fill] = FRAMES[(i + Math.floor(i / 6) * 2) % FRAMES.length];
            return (
              <li key={l.name} className="border-r border-b border-rule">
                <div className={`aspect-square overflow-hidden ${SHAPES[shape]} ${FILLS[fill]}`}><Image src={l.photo} alt="" sizes="(min-width: 1024px) 16vw, 33vw" className="size-full object-cover" /></div>
                <p className="px-2.5 py-3 text-[13px] leading-tight font-semibold sm:px-4 sm:text-base">{l.name}</p>
              </li>
            );
          })}
        </ul>

        <h3 className="mt-[clamp(48px,6vw,96px)] text-2xl font-semibold tracking-tight">Hear how they did it</h3>
        {/* Folders: each one lifts out of the row behind the next */}
        <ul className="mt-6 flex snap-x gap-3 overflow-x-auto pt-4 pb-2 [scrollbar-width:none] max-lg:-mx-4 max-lg:px-4 lg:gap-0 lg:overflow-visible">
          {gsocVideos.map((v, i) => (
            <li key={v.src} className="w-[270px] shrink-0 snap-center lg:w-auto lg:min-w-0 lg:flex-1 lg:not-first:-ml-7">
              <VideoButton src={v.src} label={v.label} className="group block w-full text-left transition-transform duration-500 ease-place focus-visible:-translate-y-4 lg:hover:-translate-y-5">
                <span className={`block h-8 w-[46%] rounded-t-2xl ${TABS[i]}`} />
                <span className={`-mt-px flex h-[330px] flex-col justify-between gap-4 rounded-2xl rounded-tl-none p-4 lg:h-[clamp(300px,27vw,410px)] lg:pr-9 ${TABS[i]}`}>
                  <span className="text-xl leading-[1.12] font-semibold tracking-tight lg:text-[clamp(1.1rem,1.6vw,1.5rem)]">{v.label}</span>
                  <span className="relative block overflow-hidden rounded-lg">
                    <Image src={gsocPosters[i]} alt="" sizes="300px" className="aspect-video w-full object-cover" />
                    <span className="absolute inset-0 m-auto grid h-12 w-11 rotate-[18deg] place-items-center rounded-[50%] bg-ink text-white transition-colors group-hover:bg-amber group-hover:text-ink">
                      <svg aria-hidden viewBox="0 0 12 12" className="size-3.5 -rotate-[18deg]" fill="currentColor"><path d="M2.5 0v12L12 6z" /></svg>
                    </span>
                  </span>
                </span>
              </VideoButton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
