import type { CSSProperties } from "react";

export type DayMark = { id: string; name: string; days: number; label: string; soon: boolean };

// When things close, on a line that starts today. Marks on the same day sit on top of each other.
export function DayStrip({ marks }: { marks: DayMark[] }) {
  const last = Math.max(14, Math.ceil(Math.max(...marks.map((m) => m.days)) / 7) * 7);
  const weeks = Array.from({ length: Math.floor(last / 7) + 1 }, (_, i) => i * 7);
  const level = (m: DayMark) => marks.slice(0, marks.indexOf(m)).filter((o) => Math.floor(o.days) === Math.floor(m.days)).length;
  return (
    <div aria-hidden className="relative mx-1.5 h-[88px]">
      {weeks.map((w) => (
        <span key={w} className="absolute top-0 bottom-5 w-px bg-ink/15" style={{ left: `${(w / last) * 100}%` }}>
          <span className={`absolute top-full pt-1 text-xs leading-4 whitespace-nowrap ${w === 0 ? "" : w === last ? "right-0" : "-translate-x-1/2"}`}>{w === 0 ? "Today" : `${w} days`}</span>
        </span>
      ))}
      <span className="absolute inset-x-0 bottom-5 h-px bg-ink/40" />
      {marks.map((m) => (
        <span key={m.id} className="group/mark absolute -translate-x-1/2 p-1 hover:z-10" style={{ left: `${(m.days / last) * 100}%`, bottom: `${22 + level(m) * 18}px` } as CSSProperties}>
          <span className={`block size-3 ring-2 ring-amber ${m.soon ? "rotate-45 bg-bad" : "rounded-full bg-ink"}`} />
          <span className={`chart-tip bottom-full whitespace-nowrap group-hover/mark:visible group-hover/mark:opacity-100 ${m.days > last / 2 ? "right-0" : "left-0"}`}><strong className="font-semibold">{m.name}</strong><br />{m.label}</span>
        </span>
      ))}
    </div>
  );
}
