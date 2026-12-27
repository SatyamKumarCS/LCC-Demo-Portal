import Image from "next/image";
import { SectionTitle } from "@/components/ui/section-title";
import { FILLS, SHAPES, type Fill, type Shape } from "@/components/ui/tile";
import { aerial, campusPhotos } from "@/content/images";
import { campuses } from "@/content/site";

const FRAMES: [Shape, Fill][] = [["arch", "brick"], ["circle", "sky"], ["leaf", "amber"], ["quarter", "brand"]];

export function Campuses() {
  return (
    <section id="campuses" className="pb-[clamp(72px,9vw,148px)]">
      <div className="wrap">
        <SectionTitle label="find us at">One college,<br />four campuses</SectionTitle>
        <ul data-stagger className="mt-[clamp(36px,5vw,72px)] grid grid-cols-2 border-t border-l border-rule lg:grid-cols-4">
          {campuses.map(([name, city], i) => (
            <li key={name} className="border-r border-b border-rule">
              <div className={`aspect-square overflow-hidden ${SHAPES[FRAMES[i][0]]} ${FILLS[FRAMES[i][1]]}`}>
                <Image src={campusPhotos[i]} alt={`${name} campus`} sizes="(min-width: 1024px) 25vw, 50vw" className="size-full object-cover" />
              </div>
              <p className="p-4 leading-snug sm:p-5"><span className="block font-semibold">{name}</span><span className="text-slate">{city}</span></p>
            </li>
          ))}
        </ul>
        <Image src={aerial} alt="Aerial view of a partner university campus with red-brick buildings and sports courts" sizes="100vw" className="mt-3 aspect-[4/3] w-full rounded-[28px] object-cover object-bottom sm:aspect-[2/1]" />
      </div>
    </section>
  );
}
