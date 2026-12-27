"use client";

import { gsap, MOTION, SplitText, useGSAP } from "./gsap";
import { onOpen } from "./on-open";
import { smoothScroll } from "./smooth-scroll";

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

// Small entrances that any section can ask for with a data attribute. Bigger scroll scenes are in scenes.ts.
export function PageMotion() {
  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION} and (pointer: fine)`, smoothScroll);
    gsap.matchMedia().add(MOTION, () => {
      const opening = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
        .fromTo("[data-hero-title]", { autoAlpha: 0, yPercent: 18 }, { autoAlpha: 1, yPercent: 0, duration: 0.9 })
        .fromTo("[data-hero-text]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.25)
        .from("[data-line=x]", { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, 0)
        .from("[data-line=y]", { scaleY: 0, duration: 1.2, ease: "expo.inOut" }, 0.15)
        .from("[data-node]", { scale: 0, duration: 0.5, ease: "back.out(2.5)", stagger: 0.06 }, 0.9)
        .fromTo("[data-hero-fact]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.08 }, 1);
      const forget = onOpen(() => opening.play());

      for (const title of all("[data-title]")) {
        const { lines } = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "pb-[0.14em] -mb-[0.14em]" });
        gsap.from(lines, { yPercent: 105, duration: 1, ease: "power4.out", stagger: 0.09, scrollTrigger: { trigger: title, start: "top 86%", once: true } });
      }
      for (const group of all("[data-stagger]")) {
        gsap.from(group.children, {
          y: 44, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity",
          scrollTrigger: { trigger: group, start: "top 84%", once: true },
        });
      }
      for (const bar of all("[data-grow]")) {
        gsap.from(bar, { scaleX: 0, transformOrigin: "0% 50%", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: bar, start: "top 88%", once: true } });
      }
      // Numbers count up to the value already in the markup, which is put back if this is torn down
      const counters = all("[data-count-to]");
      const restore = () => counters.forEach((el) => { el.textContent = el.dataset.countTo!; });
      for (const el of counters) {
        const end = el.dataset.countTo!;
        const decimals = end.split(".")[1]?.length ?? 0;
        const counter = { value: Number(el.dataset.countFrom) };
        gsap.to(counter, {
          value: Number(end), duration: 1.6, ease: "power3.inOut",
          onUpdate: () => { el.textContent = counter.value.toFixed(decimals); },
          onComplete: () => { el.textContent = end; },
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        });
      }
      return () => { forget(); restore(); };
    });
  });
  return null;
}
