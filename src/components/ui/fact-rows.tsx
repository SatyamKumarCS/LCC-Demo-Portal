import type { ReactNode } from "react";

// A headline beside a ruled list of figures
export function FactRows({ title, facts }: { title: ReactNode; facts: { figure: string; text: string }[] }) {
  return (
    <div className="wrap grid gap-x-3 gap-y-10 lg:grid-cols-2">
      <h2 data-title className="shout text-[clamp(2.4rem,5vw,5rem)]">{title}</h2>
      <dl data-stagger>
        {facts.map((f) => (
          <div key={f.text} className="flex flex-row-reverse items-center justify-between gap-8 border-t border-white/20 py-5">
            <dt className="max-w-[30ch] text-right text-[15px] leading-snug text-white/75">{f.text}</dt>
            <dd className="shout text-[clamp(2.2rem,4.4vw,4.4rem)] whitespace-nowrap">{f.figure}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
