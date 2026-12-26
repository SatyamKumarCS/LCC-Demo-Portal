import type { ReactNode } from "react";

// Slow scrolling row. Pauses on hover; scrolls by hand when reduced motion is on.
export function Marquee({ children, reverse }: { children: ReactNode; reverse?: boolean }) {
  return (
    <div className="fade-x overflow-hidden motion-reduce:overflow-x-auto">
      <div
        className="flex w-max animate-drift hover:[animation-play-state:paused]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        <ul className="flex shrink-0 items-center">{children}</ul>
        <ul className="flex shrink-0 items-center motion-reduce:hidden" aria-hidden>{children}</ul>
      </div>
    </div>
  );
}
