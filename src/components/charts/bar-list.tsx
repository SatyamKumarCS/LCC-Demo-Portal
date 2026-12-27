import Link from "next/link";
import type { ReactNode } from "react";

export type Bar = { id: string; name: string; sub: string; value: number; href: string; tip: ReactNode; tag?: string };

// Sorted horizontal bars, 0 to 100%. One hue, since every bar measures the same thing. Each row is a link,
// and shows its details on hover or keyboard focus.
export function BarList({ bars }: { bars: Bar[] }) {
  return (
    <ul className="-mx-2">
      {bars.map((b) => (
        <li key={b.id} className="group/bar relative hover:z-10 focus-within:z-10">
          <Link href={b.href} scroll={false} className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 gap-y-1.5 rounded-xl px-2 py-2 transition-colors hover:bg-paper sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_44px]">
            <span className="min-w-0 leading-5"><span className="block truncate font-semibold">{b.name}</span><span className="block truncate text-sm text-slate">{b.sub}{b.tag && `, ${b.tag}`}</span></span>
            <span aria-hidden className="h-3.5 rounded-r bg-line max-sm:col-start-1 max-sm:row-start-2"><span className="grow-in block h-full rounded-r bg-brand" style={{ width: `${b.value}%` }} /></span>
            <span className="text-right font-semibold max-sm:row-span-2 max-sm:row-start-1 max-sm:col-start-2">{b.value}%</span>
          </Link>
          <div className="chart-tip bottom-full left-2 group-focus-within/bar:visible group-focus-within/bar:opacity-100 group-hover/bar:visible group-hover/bar:opacity-100">{b.tip}</div>
        </li>
      ))}
    </ul>
  );
}
