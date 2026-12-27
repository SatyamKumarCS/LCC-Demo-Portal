import { rank } from "@/content/achievements";

const COLUMNS = 110;
const CELL = 10;
const rows = Math.ceil(rank.of / COLUMNS);
const spot = (place: number) => ({ x: ((place - 1) % COLUMNS) * CELL, y: Math.floor((place - 1) / COLUMNS) * CELL });
const last = rank.of % COLUMNS;
const now = spot(rank.now);
const before = spot(rank.before);

// Every team in the ICPC prelims as one square, in order of rank
export function RankField() {
  return (
    <section data-nav="dark" className="bg-ink pt-[clamp(72px,9vw,148px)] pb-[clamp(72px,9vw,148px)] text-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 data-title className="shout text-[clamp(2.9rem,8.6vw,9rem)]">From 523<br />to 17</h2>
          <p className="lead max-w-[32ch]">Every square is a team in the ICPC Prelims 2026, in order of rank. The big one is ours.</p>
        </div>
        <svg viewBox={`-4 -26 ${COLUMNS * CELL + 8} ${rows * CELL + 34}`} role="img" aria-label={`${rank.of.toLocaleString("en-IN")} squares, one for each team. Ours is number ${rank.now}; last year we were number ${rank.before}.`} className="mt-10 w-full">
          <defs><pattern id="teams" width={CELL} height={CELL} patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#a9d0ff" opacity=".42" /></pattern></defs>
          <rect width={COLUMNS * CELL} height={(rows - 1) * CELL} fill="url(#teams)" />
          <rect y={(rows - 1) * CELL} width={last * CELL} height={CELL} fill="url(#teams)" />
          <path d={`M${before.x + 3.5} ${before.y + 3.5}C${before.x - 40} ${before.y - 90} ${now.x + 330} ${now.y + 60} ${now.x + 206} ${now.y + 8}`} fill="none" stroke="#ffb224" strokeWidth="2.5" strokeDasharray="6 6" />
          <rect x={before.x - 4} y={before.y - 4} width="15" height="15" fill="#f07a57" />
          <rect x={now.x - 9} y={now.y - 9} width="25" height="25" fill="#ffb224" />
          <g className="max-md:hidden">
            <rect x={now.x + 24} y={now.y - 14} width="178" height="35" rx="6" fill="#ffb224" />
            <rect x={before.x - 204} y={before.y - 14} width="192" height="35" rx="6" fill="#f07a57" />
            <g fontWeight="650" fontSize="23" fill="#0b1626">
              <text x={now.x + 38} y={now.y + 12}>17, this year</text>
              <text x={before.x - 26} y={before.y + 12} textAnchor="end">523, last year</text>
            </g>
          </g>
        </svg>
        {/* The labels inside the drawing are too small to read on phones */}
        <p aria-hidden className="mt-4 flex gap-6 font-semibold md:hidden">
          <span><span className="mr-2 inline-block size-3 bg-amber" />17, this year</span>
          <span><span className="mr-2 inline-block size-3 bg-brick" />523, last year</span>
        </p>
      </div>
    </section>
  );
}
