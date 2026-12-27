export type CellRow = { name: string; chosen: boolean; cells: { name: string; done: boolean }[] };

// One square for each skill, filled once it is done. The count beside each row carries the exact value.
export function SkillCells({ rows, onToggle }: { rows: CellRow[]; onToggle: (skill: string) => void }) {
  return (
    <ul className="grid gap-3.5">
      {rows.map((r) => {
        const done = r.cells.filter((c) => c.done).length;
        return (
          <li key={r.name} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="w-full min-w-0 leading-5 font-semibold sm:w-44">{r.name}{r.chosen && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-xs font-medium whitespace-nowrap text-white">Your role</span>}</span>
            <span className="flex flex-1 gap-1">
              {r.cells.map((c) => (
                <button
                  key={c.name} type="button" aria-pressed={c.done} aria-label={`${c.name}, practised`} onClick={() => onToggle(c.name)}
                  className={`group/cell relative h-9 max-w-12 flex-1 cursor-pointer rounded-md transition-colors hover:z-10 focus-visible:z-10 ${c.done ? "bg-brand hover:bg-brand-deep" : "border-[1.5px] border-dashed border-[#8793a3] hover:bg-brand-mist"}`}
                >
                  <span aria-hidden className="chart-tip bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 whitespace-nowrap group-hover/cell:visible group-hover/cell:opacity-100 group-focus-visible/cell:visible group-focus-visible/cell:opacity-100"><strong className="font-semibold">{c.name}</strong><br />{c.done ? "Practised" : "To practise"}</span>
                </button>
              ))}
            </span>
            <span className="w-9 text-right font-semibold">{done}/{r.cells.length}</span>
          </li>
        );
      })}
    </ul>
  );
}
