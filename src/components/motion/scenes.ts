import { gsap, MOTION, ScrollTrigger, SplitText, WIDE_MOTION } from "./gsap";
import { onOpen } from "./on-open";

type SceneSetup = { when: string; setup: (root: HTMLElement) => void | (() => void) };
const all = (root: HTMLElement, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

// Words darken as they are read
const readAlong = (root: HTMLElement) => {
  const words = SplitText.create(root.querySelector("[data-words]"), { type: "words" }).words;
  gsap.from(words, { opacity: 0.16, stagger: 0.1, ease: "none", scrollTrigger: { trigger: "[data-words]", start: "top 82%", end: "bottom 45%", scrub: 0.4 } });
};

// Scroll scenes, by section. Each one runs inside a gsap.matchMedia, which undoes it when `when` stops matching.
export const scenes = {
  // The LCC tile leaves the hero and lands in the middle of the rings
  introduction: {
    when: MOTION,
    setup(root) {
      readAlong(root);

      const landing = root.querySelector<HTMLElement>("[data-landing]")!;
      const orbiters = all(root, "[data-orbiter] > span");
      gsap.from(orbiters, { scale: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.04, scrollTrigger: { trigger: landing, start: "center 72%", toggleActions: "play none none reverse" } });

      const tile = document.querySelector<HTMLElement>("[data-lcc]");
      if (!tile || !matchMedia("(min-width: 1024px)").matches) {
        gsap.from("[data-landed]", { yPercent: -160, opacity: 0, duration: 0.7, ease: "bounce.out", scrollTrigger: { trigger: landing, start: "center 85%" } });
        return;
      }
      gsap.set("[data-landed]", { autoAlpha: 0 });
      const face = tile.firstElementChild!;
      const middle = (el: Element) => {
        let [x, y] = [0, 0];
        for (let e = el as HTMLElement | null; e; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
        return { x: x + (el as HTMLElement).offsetWidth / 2, y: y + (el as HTMLElement).offsetHeight / 2 };
      };
      gsap.timeline({ scrollTrigger: { trigger: tile, start: 20, endTrigger: landing, end: "center 58%", scrub: 0.3, invalidateOnRefresh: true } })
        .to(face, { x: () => middle(landing).x - middle(tile).x, ease: "power1.inOut", duration: 1 }, 0)
        .to(face, { y: () => middle(landing).y - middle(tile).y, ease: "power2.in", duration: 1 }, 0)
        .to(face, { scale: () => landing.offsetWidth / tile.offsetWidth, rotate: 360, ease: "power1.inOut", duration: 1 }, 0);
    },
  },

  // The photo panel grows to fill the screen, the brackets open and the learners appear
  results: {
    when: WIDE_MOTION,
    setup(root) {
      const shader = root.querySelector<HTMLElement>("[data-shader]")!;
      const progress = { value: 0 };
      const half = () => root.querySelector<HTMLElement>("[data-figure]")!.offsetWidth / 2;
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top 65%", end: "bottom bottom", scrub: 0.5 } })
        .fromTo("[data-stage]", { clipPath: "inset(14% 24% 14% 24% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 3, ease: "power2.inOut" }, 0)
        .to(progress, { value: 1, duration: 3.6, onUpdate: () => { shader.dataset.progress = progress.value.toFixed(3); } }, 0)
        // The brackets start closed and uncover the figure as they part
        .from("[data-bracket=left]", { x: half, duration: 2, ease: "power2.inOut" }, 1.4)
        .from("[data-bracket=right]", { x: () => -half(), duration: 2, ease: "power2.inOut" }, 1.4)
        .fromTo("[data-figure]", { clipPath: "inset(-10% 50%)" }, { clipPath: "inset(-10% 0%)", duration: 2, ease: "power2.inOut" }, 1.4)
        .from("[data-claim]", { opacity: 0, y: 30, duration: 1 }, 2.8)
        .from("[data-chip]", { scale: 0, opacity: 0, duration: 0.7, ease: "back.out(1.6)", stagger: { each: 0.09, from: "random" } }, 3)
        .to({}, { duration: 0.8 });
    },
  },

  // One steady climb: the camera never stops, and the LCC tile hops from stair to stair to keep up.
  // It lands in the open slot at the top.
  stairs: {
    when: WIDE_MOTION,
    setup(root) {
      const stairs = all(root, "[data-stair]");
      const climbs = stairs.length - 1;
      const run = () => stairs[1].offsetLeft - stairs[0].offsetLeft;
      const rise = () => stairs[0].offsetTop - stairs[1].offsetTop;
      const START = 0.2;
      const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.9, invalidateOnRefresh: true } });
      timeline.to("[data-flight]", { x: () => -climbs * run(), y: () => climbs * rise(), duration: climbs, ease: "none", force3D: true }, START);
      stairs.slice(1).forEach((stair, i) => {
        const step = i + 1;
        const at = START + i + 0.18; // the hop takes the middle of each climb
        timeline
          .to("[data-hopper]", { x: () => step * run(), duration: 0.64, ease: "sine.inOut" }, at)
          .to("[data-hopper]", { rotate: 360 * step, duration: 0.64, ease: "sine.inOut" }, at)
          .to("[data-hopper]", { y: () => -step * rise() - innerHeight * 0.1, duration: 0.36, ease: "sine.out" }, at)
          .to("[data-hopper]", { y: () => -step * rise(), duration: 0.28, ease: "sine.in" }, at + 0.36)
          // Tweens in a scrubbed timeline wait for their turn, so starting states need immediateRender
          .from(stair.querySelectorAll("[data-pop]"), { scale: 0.5, y: 26, opacity: 0, immediateRender: true, duration: 0.5, ease: "power2.out", stagger: 0.07 }, at + 0.05);
      });
      timeline.to("[data-cheer]", { y: -18, duration: 0.16, stagger: 0.06, repeat: 1, yoyo: true, ease: "sine.out" }).to({}, { duration: 0.35 });
    },
  },

  // The people in the letters roll into their places
  roll: {
    when: MOTION,
    setup(root) {
      const people = all(root, "[data-roll]");
      gsap.set(people, { autoAlpha: 1 });
      const roll = gsap.from(people, { paused: true, x: () => -innerWidth, rotate: -720, duration: 1.2, ease: "power3.out", stagger: { each: 0.09, from: "end" } });
      return onOpen(() => roll.play());
    },
  },

  // The team stands up for the photo
  lineup: {
    when: MOTION,
    setup(root) {
      const rise = gsap.from(all(root, "[data-stand]"), { paused: true, yPercent: 115, duration: 0.9, ease: "back.out(1.3)", stagger: { each: 0.035, from: "random" }, clearProps: "transform" });
      let forget = () => {};
      ScrollTrigger.create({ trigger: root, start: "top 88%", once: true, onEnter: () => { forget = onOpen(() => rise.play()); } });
      return () => forget();
    },
  },

  // A statement read along with the scroll, with things drifting past it
  statement: {
    when: MOTION,
    setup(root) {
      readAlong(root);
      for (const thing of all(root, "[data-float]")) {
        const drift = Number(thing.dataset.float);
        gsap.fromTo(thing, { y: drift, rotate: drift / 8 }, { y: -drift, rotate: -drift / 8, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      }
    },
  },
} satisfies Record<string, SceneSetup>;

export type SceneName = keyof typeof scenes;
