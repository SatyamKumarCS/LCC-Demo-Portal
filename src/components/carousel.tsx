"use client";

import { useEffect, useRef, type ReactNode } from "react";

const SPEED = 40; // pixels per second

// Endless row that drifts right to left. Dragging moves it by hand; hover, keyboard
// focus or an open video pauses it. Cards that leave on the left rejoin on the right, so the
// items together must be wider than the row plus one card.
export function Carousel({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const items = [...ul.children] as HTMLElement[];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const canHover = matchMedia("(hover: hover)");
    const events = new AbortController();
    const { signal } = events;
    let total = 0;
    let lefts: number[] = [];
    let offset = 0;
    let velocity = 0;
    let pending = 0; // distance still to travel to reach a card focused by keyboard
    let frame = 0;
    let last = 0;
    let drag: { id: number; x: number; moved: boolean } | null = null;

    const measure = () => {
      const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
      lefts = items.map((el) => el.offsetLeft);
      total = items.reduce((sum, el) => sum + el.offsetWidth + gap, 0);
    };
    const draw = () => {
      offset = ((offset % total) + total) % total;
      items.forEach((el, i) => {
        const wrapped = lefts[i] + el.offsetWidth < offset ? total : 0;
        el.style.transform = `translate3d(${wrapped - offset}px, 0, 0)`;
      });
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const paused =
        reduced.matches || drag || (canHover.matches && ul.matches(":hover")) ||
        ul.querySelector(":focus-visible, dialog[open]");
      velocity += ((paused ? 0 : SPEED) - velocity) * Math.min(1, dt * 6);
      const step = reduced.matches ? pending : pending * Math.min(1, dt * 7);
      pending -= step;
      offset += velocity * dt + step;
      draw();
      frame = requestAnimationFrame(tick);
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(ul);
    // Only animate while the row is on screen
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    view.observe(ul);

    const inDialog = (e: Event) => (e.target as Element).closest("dialog");
    ul.addEventListener("pointerdown", (e) => {
      if (e.button === 0 && !inDialog(e)) drag = { id: e.pointerId, x: e.clientX, moved: false };
    }, { signal });
    window.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      // Capturing the pointer also stops a drag from counting as a click on a video
      if (!drag.moved) ul.setPointerCapture(e.pointerId);
      drag.moved = true;
      drag.x = e.clientX;
      pending = 0;
      offset -= dx;
    }, { signal });
    for (const type of ["pointerup", "pointercancel"] as const) {
      window.addEventListener(type, () => { drag = null; }, { signal });
    }
    ul.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
    ul.addEventListener("focusin", (e) => {
      if (inDialog(e) || !(e.target as Element).matches(":focus-visible")) return;
      const card = (e.target as Element).getBoundingClientRect();
      const row = ul.getBoundingClientRect();
      if (card.left < row.left || card.right > row.right) pending = card.left - row.left - 16;
    }, { signal });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      events.abort();
    };
  }, []);

  return (
    <ul ref={list} aria-label={label} className={`relative grid touch-pan-y grid-flow-col justify-start overflow-clip select-none *:will-change-transform ${className}`}>
      {children}
    </ul>
  );
}
