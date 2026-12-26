import Image from "next/image";
import type { ReactNode } from "react";
import { portraits } from "@/content/images";

export type PreviewRow = { mark?: string; name: string; meta: string; status: string };

// Entry card for one audience, with a small preview panel cropped by its lower edge.
export function AudienceCard({
  dark, label, title, text, cta, href, tag, rows,
}: {
  dark?: boolean; label: string; title: ReactNode; text: string; cta: string; href: string; tag: string; rows: PreviewRow[];
}) {
  return (
    <a
      href={href}
      className={`card group flex flex-col overflow-hidden pb-0! text-left transition-transform duration-250 ease-out hover:-translate-y-[3px] ${dark ? "card-dark" : "card-tint"}`}
    >
      <span className={`eyebrow ${dark ? "text-brand-sky" : "text-brand-deep"}`}>{label}</span>
      <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)]">{title}</h2>
      <p className={`mt-3.5 max-w-[42ch] ${dark ? "text-white/75" : "text-slate"}`}>{text}</p>
      <span className={`btn mt-6 self-start ${dark ? "bg-white text-navy group-hover:bg-brand-soft" : "btn-brand"}`}>
        {cta} <span aria-hidden>→</span>
      </span>
      <div className={`mt-8 -mx-1 flex-1 rounded-t-2xl border border-b-0 px-4 pt-3 pb-3 ${dark ? "border-white/15 bg-white/[.07]" : "border-line bg-white shadow-[0_-8px_30px_-18px_#00245240]"}`}>
        <p className={`pb-2 text-[13px] font-semibold ${dark ? "text-white/65" : "text-slate"}`}>{tag}</p>
        <ul>
          {rows.map((r) => (
            <li key={r.name} className={`flex items-center gap-3 border-t py-2.5 ${dark ? "border-white/10" : "border-line"}`}>
              {r.mark ? (
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-deep text-[13px] font-semibold text-white" aria-hidden>
                {r.mark}
              </span>
              ) : (
                <Image src={portraits[r.name]} alt="" width={80} height={80} className="size-10 shrink-0 rounded-full object-cover" />
              )}
              <span className="min-w-0 flex-1 leading-snug">
                <span className="block text-[15px] font-semibold">{r.name}</span>
                <span className={`block text-[13px] ${dark ? "text-white/65" : "text-slate"}`}>{r.meta}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold ${dark ? "bg-[#06d6a02b] text-[#5ff0c8]" : "bg-brand-soft/60 text-[#004a9f]"}`}>
                {r.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </a>
  );
}
