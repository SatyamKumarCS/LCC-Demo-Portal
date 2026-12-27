import type { ReactNode } from "react";

// The colour each role goes by, in the same order
export const ROLE_TONES = ["--color-sky", "--color-brick", "--color-amber", "--color-brand-mist", "--color-sky", "--color-amber"];

// One looping mark per role, in the same order as `roles` in site.ts. Styles are in globals.css.
const GLYPHS: ReactNode[] = [
  // Software: blocks turning into place
  <g key="0"><g className="glyph-turn"><path d="M10 10h38v38H10zM52 52h38v38H52z" /></g><g className="glyph-turn glyph-late"><circle cx="71" cy="29" r="19" /><circle cx="29" cy="71" r="19" /></g></g>,
  // AI: signals round a core
  <g key="1"><circle cx="50" cy="50" r="15" className="glyph-pulse" /><g className="glyph-spin"><circle cx="50" cy="13" r="8" /><circle cx="82" cy="68.5" r="8" /><circle cx="18" cy="68.5" r="8" /></g><circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" strokeWidth="2" /></g>,
  // Full-stack: layers sliding over each other
  <g key="2"><path className="glyph-slide" d="M8 12h50v22H8z" /><path className="glyph-slide glyph-late" d="M8 39h50v22H8z" /><path className="glyph-slide glyph-later" d="M8 66h50v22H8z" /></g>,
  // Frontend: a layout rearranging itself
  <g key="3"><path d="M8 10h84v14H8z" /><path className="glyph-swap-a" d="M8 30h50v60H8z" /><path className="glyph-swap-b" d="M64 30h28v60H64z" /></g>,
  // Backend: a stack of discs
  <g key="4">{[74, 50, 26].map((y, i) => <g key={y} className={`glyph-bob ${["", "glyph-late", "glyph-later"][i]}`}><ellipse cx="50" cy={y} rx="38" ry="15" stroke="var(--tone)" strokeWidth="4" /></g>)}</g>,
  // Product: a chart taking its share
  <g key="5"><path d="M46 14v40h40A40 40 0 1 1 46 14z" /><path className="glyph-share" d="M54 6a40 40 0 0 1 40 40H54z" /></g>,
];

export function RoleGlyph({ index }: { index: number }) {
  return <svg aria-hidden viewBox="0 0 100 100" className="glyph" fill="currentColor">{GLYPHS[index]}</svg>;
}
