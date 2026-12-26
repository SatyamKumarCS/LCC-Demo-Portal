"use client";

import { useRef, useState, type ReactNode } from "react";

// Any content that opens a video in a dialog. The video loads only after a click.
export function VideoButton({ src, label, className = "", children }: { src: string; label: string; className?: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Play video: ${label}`}
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}
        className={`cursor-pointer ${className}`}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="m-auto w-fit max-w-[92vw] overflow-visible bg-transparent backdrop:bg-black/75"
      >
        <form method="dialog" className="mb-2 flex justify-end">
          <button className="min-h-11 cursor-pointer rounded-lg bg-white px-4 text-[15px] font-semibold">Close</button>
        </form>
        {open && <video src={src} controls autoPlay playsInline className="max-h-[78vh] max-w-full rounded-xl bg-black" />}
      </dialog>
    </>
  );
}
