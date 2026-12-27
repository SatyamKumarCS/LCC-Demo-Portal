import Image from "next/image";
import { SectionTitle } from "@/components/ui/section-title";
import { collaboratePhotos } from "@/content/images";
import { collaborate } from "@/content/site";

export function Collaborate() {
  return (
    <section id="collaborate" className="band wrap grid gap-x-[5vw] gap-y-10 lg:grid-cols-[1fr_1.25fr]">
      <SectionTitle label="no job opening needed">Meet learners<br />before you hire</SectionTitle>
      <div className="border-b border-rule">
        {collaborate.map((c, i) => (
          <details key={c.title} name="collaborate" open={i === 0} className="accordion group border-t border-rule">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(1.4rem,2.3vw,2.2rem)] leading-tight font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
              {c.title}
              <svg aria-hidden viewBox="0 0 20 20" className="size-6 shrink-0 transition-transform duration-500 ease-place group-open:rotate-45" stroke="currentColor" strokeWidth="1.6"><path d="M10 1v18M1 10h18" /></svg>
            </summary>
            <div className="grid items-end gap-6 pb-8 sm:grid-cols-[1fr_1.5fr]">
              <p className="lead max-w-[28ch]">{c.text}</p>
              <Image src={collaboratePhotos[i].src} alt={collaboratePhotos[i].alt} sizes="(min-width: 1024px) 460px, 100vw" className="aspect-[16/10] w-full rounded-[20px] object-cover" />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
