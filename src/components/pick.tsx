// A rounded drop-down for filters
export function Pick({ label, value, set, options }: { label: string; value: string; set: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="relative max-w-full">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)} className="min-h-10 max-w-full cursor-pointer appearance-none rounded-full border border-[#c6cedb] bg-white pr-9 pl-4 font-[550] text-ellipsis hover:border-brand pointer-coarse:min-h-11 pointer-coarse:text-base">
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#5b6271]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </label>
  );
}
