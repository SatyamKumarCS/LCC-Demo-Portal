import Image from "next/image";
import { portraits, recruiterLogos } from "@/content/images";
import { feedback } from "@/content/site";

const AVATAR = "size-12 shrink-0 rounded-full border-2 border-[#f6f7f9] not-first:-ml-4";

// Only reviews with a named learner are shown.
const reviews = feedback.filter((f) => f.learners.length > 0);

function Cards({ copy }: { copy?: boolean }) {
  return (
    <ul className={copy ? "motion-reduce:hidden" : ""} aria-hidden={copy}>
      {reviews.map((f) => (
        <li key={f.company} className="pb-4">
          <article className="flex flex-col gap-5 rounded-[12px] bg-[#f6f7f9] p-5 text-[#16191d]">
            <Image src={recruiterLogos[f.company]} alt={f.company} className="h-9 w-auto max-w-[130px] self-start object-contain object-left mix-blend-multiply" />
            <div>
              <p className="text-[15px] leading-[1.62] font-medium">{f.text}</p>
              <p className="mt-2 text-sm text-[#5b6271]">Feedback from the {f.role}, {f.company}</p>
            </div>
            <div className="flex items-center gap-4 border-t border-dashed border-[#d3d9e0] pt-5">
              <div className="flex">
                {f.learners.map((name) =>
                  portraits[name] ? (
                    <Image key={name} src={portraits[name]} alt="" loading="eager" className={`${AVATAR} object-cover`} />
                  ) : (
                    <span key={name} aria-hidden className={`${AVATAR} grid place-items-center bg-brand-soft text-lg font-semibold text-[#004a9f]`}>{name[0]}</span>
                  ),
                )}
              </div>
              <p className="flex flex-col">
                <span className="text-base leading-[1.26] font-semibold">{f.learners.join(" and ")}</span>
                <span className="text-sm leading-[1.62] font-medium text-[#5b6271]">NST {f.learners.length > 1 ? "learners" : "learner"}, {f.company}</span>
              </p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

// Cards drift upwards in a loop. Hover or keyboard focus pauses them; reduced motion makes it a plain scroll area.
export function FeedbackReel() {
  return (
    <div
      role="region"
      aria-label="Feedback from hiring managers"
      tabIndex={0}
      className="group h-[520px] overflow-hidden [mask-image:linear-gradient(transparent,#000_72px,#000_calc(100%_-_72px),transparent)] motion-reduce:overflow-y-auto motion-reduce:[mask-image:none] lg:h-[640px]"
    >
      <div className="animate-rise will-change-transform group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused]">
        <Cards />
        <Cards copy />
      </div>
    </div>
  );
}
