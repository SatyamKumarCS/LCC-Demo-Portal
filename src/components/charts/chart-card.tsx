"use client";

import { useId, useState, type ReactNode } from "react";

export type Table = { head: string[]; rows: (string | number)[][] };

// Frame for every dashboard block: title, one line on what it shows, and the same data as a table.
export function ChartCard({ title, note, table, action, className = "", children }: {
  title: string; note?: string; table?: Table; action?: ReactNode; className?: string; children: ReactNode;
}) {
  const id = useId();
  const [asTable, setAsTable] = useState(false);
  return (
    <section aria-labelledby={id} className={`flex min-w-0 flex-col p-card p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id={id} className="text-lg leading-6 font-semibold">{title}</h2>
          {note && <p className="mt-0.5 text-sm leading-5 text-slate">{note}</p>}
        </div>
        <div className="-mt-2.5 flex shrink-0 items-center gap-4">
          {table && table.rows.length > 0 && (
            <button type="button" aria-pressed={asTable} onClick={() => setAsTable(!asTable)} className="min-h-11 cursor-pointer text-sm font-semibold underline-offset-4 hover:underline">
              {asTable ? "Chart" : "Table"}<span className="sr-only"> view of {title}</span>
            </button>
          )}
          {action}
        </div>
      </div>
      <div className="mt-5 flex min-h-0 flex-1 flex-col">
        {asTable && table ? (
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-rule">{table.head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-semibold last:pr-0">{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i} className="border-b border-line last:border-0">{r.map((c, j) => j ? <td key={j} className="py-2.5 pr-4 align-top last:pr-0">{c}</td> : <th key={j} scope="row" className="py-2.5 pr-4 align-top font-medium">{c}</th>)}</tr>)}</tbody>
          </table>
        ) : children}
      </div>
    </section>
  );
}

// What a block says before there is anything to show
export function ChartEmpty({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col items-start justify-center gap-4 rounded-2xl border border-dashed border-rule p-6 leading-6">{children}</div>;
}
