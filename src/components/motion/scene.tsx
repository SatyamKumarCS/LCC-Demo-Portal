"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { scenes, type SceneName } from "./scenes";

// Gives a server-rendered section its scroll scene. The markup inside is already the finished state.
export function Scene({ run, className, children }: { run: SceneName; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const { when, setup } = scenes[run];
    gsap.matchMedia().add(when, () => setup(root.current!));
  }, { scope: root });
  return <div ref={root} className={className}>{children}</div>;
}
