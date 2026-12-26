"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

// Every GSAP animation on the page. Sections opt in with data attributes, so they stay server
// components. Nothing here runs when the visitor prefers reduced motion.
export function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero: headline words rise, then the two cards tilt up into place
      const headline = SplitText.create("[data-hero-title]", { type: "words" });
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .set("[data-hero-title]", { autoAlpha: 1 })
        .from(headline.words, { yPercent: 70, rotate: 5, opacity: 0, transformOrigin: "0% 100%", duration: 1, stagger: 0.08 })
        .fromTo("[data-hero-text]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.4)
        .fromTo("[data-hero-card]",
          { autoAlpha: 0, y: 110, rotateX: -24, transformPerspective: 1200, transformOrigin: "50% 100%" },
          { autoAlpha: 1, y: 0, rotateX: 0, duration: 1.2, stagger: 0.14, clearProps: "transform" }, 0.5)
        .fromTo("[data-hero-fact]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.15 }, 1.2);

      // Section headlines: words rise as each one arrives
      for (const title of all("[data-title]")) {
        const { words } = SplitText.create(title, { type: "words" });
        gsap.from(words, {
          yPercent: 60, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.06,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
      }

      // Groups whose items arrive one after another
      for (const group of all("[data-stagger]")) {
        gsap.from(group.children, {
          y: 50, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: "transform,opacity",
          scrollTrigger: { trigger: group, start: "top 82%", once: true },
        });
      }

      // Numbers that run from data-count-from to data-count-to. The markup already holds the final
      // number, and it is put back if the animation is ever torn down.
      const counters = all("[data-count-to]");
      const restoreCounters = () => counters.forEach((el) => { el.textContent = el.dataset.countTo!; });
      restoreCounters();
      for (const el of counters) {
        const end = el.dataset.countTo!;
        const decimals = end.split(".")[1]?.length ?? 0;
        const counter = { value: Number(el.dataset.countFrom) };
        gsap.to(counter, {
          value: Number(end), duration: 1.8, ease: "power3.inOut",
          onUpdate: () => { el.textContent = counter.value.toFixed(decimals); },
          onComplete: () => { el.textContent = end; },
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        });
      }

      // Google ID badges swing on their lanyards
      gsap.from("[data-badge]", {
        rotate: (i) => (i ? -16 : 16), transformOrigin: "50% 0%", duration: 2.4, ease: "elastic.out(1, 0.3)", stagger: 0.12,
        scrollTrigger: { trigger: "[data-badge]", start: "top 75%", once: true },
      });

      // Achievements: a panel shrinks back as the next one slides over it
      const panels = all("[data-panel]");
      panels.slice(0, -1).forEach((panel, i) => {
        if (getComputedStyle(panel.parentElement!).position !== "sticky") return;
        gsap.to(panel, {
          scale: 0.93, transformOrigin: "50% 0%", ease: "none",
          scrollTrigger: { trigger: panels[i + 1].parentElement, start: "top bottom", end: "top 120px", scrub: true },
        });
      });
      for (const photo of all("[data-cutout]")) {
        gsap.from(photo, {
          y: 90, opacity: 0, duration: 1.1, ease: "power3.out",
          scrollTrigger: { trigger: photo.closest("[data-panel]"), start: "top 55%", once: true },
        });
      }
      gsap.from("[data-dot]", {
        scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2.5)", stagger: 0.007,
        scrollTrigger: { trigger: "[data-dots]", start: "top 70%", once: true },
      });

      // Hiring steps: the line fills with the scroll and lights each number it reaches
      gsap.from("[data-steps-line]", {
        scaleY: 0, transformOrigin: "50% 0%", ease: "none",
        scrollTrigger: { trigger: "[data-steps]", start: "top 65%", end: "bottom 55%", scrub: 0.4 },
      });
      for (const step of all("[data-step]")) {
        gsap.from(step, {
          backgroundColor: "#21385c", color: "#ffffff", scale: 0.86, duration: 0.35,
          scrollTrigger: { trigger: step, start: "center 62%", toggleActions: "play none none reverse" },
        });
      }

      // Collaborate: photo panels unmask from the bottom edge
      gsap.from("[data-reveal]", {
        clipPath: "inset(100% 0% 0% 0% round 28px)", duration: 1.1, ease: "power4.inOut", stagger: 0.13, clearProps: "clipPath",
        scrollTrigger: { trigger: "[data-reveal]", start: "top 80%", once: true },
      });

      // Campuses: the aerial photo opens out as you scroll to it
      gsap.fromTo("[data-expand]",
        { clipPath: "inset(16% 20% 16% 20% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: "[data-expand]", start: "top 90%", end: "top 25%", scrub: 0.4 } });
      gsap.fromTo("[data-expand] img", { scale: 1.2 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: "[data-expand]", start: "top 90%", end: "top 25%", scrub: 0.4 } });

      // Its title waits until the photo is wide enough to hold it
      gsap.from("[data-expand] h2", {
        opacity: 0, y: 24, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: "[data-expand]", start: "top 32%", toggleActions: "play none none reverse" },
      });

      // Footer: the big name rises letter by letter
      const name = SplitText.create("[data-wordmark]", { type: "chars", aria: "none" });
      gsap.from(name.chars, {
        yPercent: 100, duration: 1, ease: "power4.out", stagger: 0.03,
        scrollTrigger: { trigger: "[data-wordmark]", start: "top 98%", once: true },
      });
      return restoreCounters;
    });
  });
  return null;
}
