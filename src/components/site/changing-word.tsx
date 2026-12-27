"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION } from "@/components/motion/gsap";
import { isPaused } from "@/components/motion/paused";

// The last word of a headline. It swaps letter by letter; screen readers get only the first word.
export function ChangingWord({ words }: { words: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const letters = [...ref.current!.children];
    const enter = index ? gsap.from(letters, { opacity: 0, yPercent: 45, rotate: 8, duration: 0.5, ease: "back.out(2)", stagger: 0.03 }) : null;
    let leave: gsap.core.Tween | undefined;
    const timer = setInterval(() => {
      if (isPaused() || document.hidden || scrollY > innerHeight) return;
      clearInterval(timer);
      leave = gsap.to(letters, { opacity: 0, yPercent: -30, duration: 0.3, ease: "power2.in", stagger: 0.025, onComplete: () => setIndex((i) => (i + 1) % words.length) });
    }, index ? 2600 : 3800);
    return () => { clearInterval(timer); enter?.kill(); leave?.kill(); };
  }, [index, words]);

  return (
    <>
      <span className="sr-only">{words[0]}</span>
      <span key={index} ref={ref} aria-hidden className="text-brand-deep">
        {[...words[index]].map((letter, i) => <span key={i} className="inline-block">{letter}</span>)}
      </span>
    </>
  );
}
