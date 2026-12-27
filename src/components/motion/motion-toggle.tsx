"use client";

import { setPaused, usePaused } from "./paused";

export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = usePaused();
  return (
    <button type="button" onClick={() => setPaused(!paused)} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold motion-reduce:hidden ${className}`}>
      <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="currentColor">
        {paused ? <path d="M2 0v12l10-6z" /> : <path d="M1 0h3.5v12H1zM7.5 0H11v12H7.5z" />}
      </svg>
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
