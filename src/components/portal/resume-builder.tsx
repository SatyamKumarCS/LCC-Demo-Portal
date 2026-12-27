"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import type { Customizable, Plugins } from "@dnd-kit/abstract";
import { Accessibility } from "@dnd-kit/dom";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { useEffect, useRef, useState } from "react";
import { AtsPanel } from "@/components/ats-panel";
import { ResumeImport } from "@/components/resume-import";
import { ResumeSection } from "@/components/resume-section";
import { ResumeSheet } from "@/components/resume-sheet";
import { HEADER, isUsualOrder, personal, resetOrder, SECTIONS, setOrder, useDraft, useOrder, useResumes, type Entry } from "@/lib/resume-draft";
import { useStudentName } from "@/lib/student";

const PAGE = { width: 794, height: 1123 }; // A4 at 96 dpi
const BASE = 14.5; // px text size before shrinking
const SMALLEST = 11.5;

const ZoomIcon = ({ d }: { d: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d={d} /></svg>
);

function Preview() {
  const draft = useDraft();
  const name = useStudentName();
  const order = useOrder();
  const area = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(PAGE.width);
  const [zoom, setZoom] = useState<number | null>(null); // null fits the page to the space
  const [fit, setFit] = useState<"full" | "shrunk" | "long">("full");
  const [length, setLength] = useState(PAGE.height);

  // Shrink the text a little at a time until everything is on one page
  useEffect(() => {
    const el = content.current!;
    const sheet = el.parentElement!;
    const measure = () => {
      let size = BASE;
      sheet.style.fontSize = `${size}px`;
      while (sheet.scrollHeight > PAGE.height && size > SMALLEST) {
        size -= 0.25;
        sheet.style.fontSize = `${size}px`;
      }
      const long = sheet.scrollHeight > PAGE.height;
      setFit(long ? "long" : size < BASE ? "shrunk" : "full");
      setLength(sheet.scrollHeight);
    };
    const contentSize = new ResizeObserver(measure);
    contentSize.observe(el);
    const areaSize = new ResizeObserver(([entry]) => { if (entry.contentRect.width) setRoom(entry.contentRect.width); });
    areaSize.observe(area.current!);
    return () => { contentSize.disconnect(); areaSize.disconnect(); };
  }, []);

  const scale = zoom ?? Math.min(1, room / PAGE.width);
  const step = (by: number) => setZoom(Math.min(1.5, Math.max(0.3, Math.round((scale + by) * 10) / 10)));
  const tool = "grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-[#f6f7f9] xl:size-8";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-[57px] flex-wrap items-center justify-between gap-3 border-b border-[#e1e5ea] bg-white px-5 py-3">
        <p role="status" className={`rounded-full px-2.5 py-1 text-xs leading-[18px] font-[550] tracking-[.06px] ${fit === "full" ? "bg-[#d9fced] text-[#007a51]" : "bg-[#fff3d6] text-[#9a5200]"}`}>
          {fit === "full" ? "Fits on one page" : fit === "shrunk" ? "Auto-fitted to one page" : "Longer than one page. Try fewer points."}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Zoom out" onClick={() => step(-0.1)} className={tool}><ZoomIcon d="M8 12h8" /></button>
          <span className="w-11 text-center text-xs text-[#5b6271] tabular-nums">{Math.round(scale * 100)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => step(0.1)} className={tool}><ZoomIcon d="M8 12h8M12 8v8" /></button>
          <button type="button" aria-label="Fit page to space" title="Fit page to space" onClick={() => setZoom(null)} className={`${tool} border border-[#e1e5ea]`}><svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg></button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-[#dceaff] p-4 sm:p-8 2xl:p-[90px] xl:px-[70px] xl:py-[60px]">
        <div ref={area}>
          <div className="mx-auto" style={{ width: PAGE.width * scale, height: length * scale }}>
            <div className="origin-top-left shadow-[0_18px_44px_-22px_#00245266]" style={{ width: PAGE.width, transform: `scale(${scale})` }}>
              <ResumeSheet ref={content} draft={draft} name={name} order={order} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Prints only the resume, from a hidden frame. The browser's print window saves it as a PDF.
export function savePdf(name: string) {
  const sheet = document.querySelector(".resume-sheet");
  if (!sheet) return;
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.append(frame);
  const doc = frame.contentDocument!;
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((s) => doc.head.append(doc.importNode(s, true)));
  // Font names live in classes on the page, so the frame needs them too
  doc.documentElement.className = `${document.documentElement.className} ${sheet.closest(".portal")?.className ?? ""}`;
  doc.documentElement.style.cssText = "display:block;padding:0;height:auto";
  doc.body.append(doc.importNode(sheet, true));
  const title = document.title;
  setTimeout(() => {
    document.title = name.replace(/[\\/:*?"<>|]+/g, " ").trim().replace(/\s+/g, "_"); // becomes the file name
    frame.contentWindow!.print();
    document.title = title;
    setTimeout(() => frame.remove(), 60_000);
  }, 600);
}

const sectionOf = (key: string) => SECTIONS.find((s) => s.key === key)!;
const titleOf = (id: unknown) => sectionOf(String(id))?.title ?? "Section";
const place = (source: unknown) => (isSortable(source as never) ? `position ${(source as { index: number }).index + 1}` : "place");

const Grip = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 16 16" className={className} fill="currentColor">{[3, 8, 13].flatMap((y) => [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}</svg>
);

type Moving = { operation: { source: { id: string | number } | null }; canceled?: boolean };
// Spoken by screen readers while a section moves
const plugins: Customizable<Plugins> = (defaults) => [...defaults, Accessibility.configure({
  screenReaderInstructions: { draggable: "Press Space to pick up this section, the arrow keys to move it, Space again to drop it, or Escape to cancel." },
  announcements: {
    dragstart: ({ operation: { source } }: Moving) => (source ? `Picked up ${titleOf(source.id)}.` : undefined),
    dragover: ({ operation: { source } }: Moving) => (source ? `${titleOf(source.id)} is at ${place(source)}.` : undefined),
    dragend: ({ operation: { source }, canceled }: Moving) => (source ? `${titleOf(source.id)} ${canceled ? "went back to where it was" : `dropped at ${place(source)}`}.` : undefined),
  },
})];

function MovableSection({ id, index, entries }: { id: string; index: number; entries: Entry[] }) {
  const { ref, handleRef, isDragging } = useSortable({ id, index, modifiers: [RestrictToVerticalAxis] });
  return (
    <div ref={ref} data-section={id} className={`relative rounded-xl ${isDragging ? "z-10 shadow-[0_16px_36px_#00245233]" : ""}`}>
      <ResumeSection section={sectionOf(id)} entries={entries} movable />
      <button ref={handleRef} type="button" aria-label={`Move ${titleOf(id)}`} title="Drag to move" className="absolute top-[7px] left-1 grid size-11 cursor-grab touch-none place-items-center rounded-lg text-[#7a8294] hover:bg-[#edeff3] hover:text-[#16191d] active:cursor-grabbing">
        <Grip className="size-[18px]" />
      </button>
    </div>
  );
}

// On wide screens the editor is always there, and the right side shows the preview or the score.
// Smaller screens show one of the three at a time.
export type Side = "edit" | "preview" | "ats";

export function ResumeBuilder({ side, setSide, score }: { side: Side; setSide: (side: Side) => void; score: number }) {
  const { id, draft, locked } = useResumes().current;
  const name = useStudentName();
  const order = useOrder();
  const editor = useRef<HTMLDivElement>(null);
  const label = { edit: "Edit", preview: "Preview", ats: `ATS score ${score}` };
  const tab = "min-h-12 cursor-pointer border-b-[3px] border-transparent font-[550] text-[#5b6271] aria-pressed:border-brand aria-pressed:text-brand";

  const goTo = (key: string) => {
    setSide(matchMedia("(min-width: 80rem)").matches ? "ats" : "edit");
    // The editor may only just be appearing
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const box = editor.current?.querySelector<HTMLDetailsElement>(`[data-section="${key}"] details`);
      if (!box) return;
      box.open = true;
      box.scrollIntoView({ block: "start" });
      box.querySelector("summary")?.focus({ preventScroll: true });
    }));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div role="group" aria-label="Show" className="grid grid-cols-3 border-b border-[#e1e5ea] bg-white xl:hidden">
        {(["edit", "preview", "ats"] as const).map((s) => <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)} className={tab}>{label[s]}</button>)}
      </div>
      <div key={id} ref={editor} className={`relative grid content-start gap-5 bg-white p-5 pb-16 xl:overflow-y-auto xl:border-r xl:border-[#e1e5ea] ${side === "edit" ? "" : "max-xl:hidden"}`}>
        {locked ? <p className="rounded-xl bg-[#e5f1ff] p-4 text-[#434a57]"><strong className="block text-base leading-6 font-[550] text-[#16191d]">This resume is locked</strong>Press Unlock to edit at the top to change it.</p> : <ResumeImport />}
        <div inert={!!locked} className={`grid content-start gap-5 ${locked ? "opacity-55" : ""}`}>
        {HEADER.map((key) => <div key={key} data-section={key}><ResumeSection section={sectionOf(key)} entries={key === "basics" ? [personal(draft, name)] : draft[key] ?? []} /></div>)}
        <div className="-mb-2 flex min-h-9 flex-wrap items-center justify-between gap-x-4">
          <p className="text-[#5b6271]">Drag <Grip className="inline size-4 align-[-3px]" /> to change the order on your resume.</p>
          {!isUsualOrder(order) && <button type="button" onClick={resetOrder} className="min-h-9 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Reset order</button>}
        </div>
        <DragDropProvider
          plugins={plugins}
          onDragEnd={({ canceled, operation: { source } }) => {
            if (canceled || !isSortable(source) || source.index === source.initialIndex) return;
            const next = [...order];
            next.splice(source.index, 0, ...next.splice(source.initialIndex, 1));
            setOrder(next);
          }}
        >
          {order.map((key, i) => <MovableSection key={key} id={key} index={i} entries={draft[key] ?? []} />)}
        </DragDropProvider>
        </div>
      </div>
      <div className={`relative min-h-0 min-w-0 flex-1 flex-col xl:flex ${side === "edit" ? "max-xl:absolute max-xl:h-0 max-xl:w-full max-xl:overflow-hidden" : "flex"}`}>
        <div role="group" aria-label="Right side" className="grid shrink-0 grid-cols-2 border-b border-[#e1e5ea] bg-white max-xl:hidden">
          {(["preview", "ats"] as const).map((s) => <button key={s} type="button" aria-pressed={(side === "ats") === (s === "ats")} onClick={() => setSide(s)} className={tab}>{label[s]}</button>)}
        </div>
        {/* The preview stays on the page while hidden, because the PDF is made from it */}
        <div className={side === "ats" ? "invisible absolute h-0 w-full overflow-hidden" : `flex min-h-0 flex-1 flex-col ${side === "edit" ? "max-xl:invisible" : ""}`}><Preview /></div>
        {side === "ats" && <AtsPanel onFix={goTo} />}
      </div>
    </div>
  );
}
