"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Body, Constraint, Engine } from "matter-js";
import Image from "next/image";
import { useRef, useState } from "react";
import { ICONS, look, SkillFace, skills } from "@/components/skill";
import { portraits } from "@/content/images";
import { roles } from "@/content/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const BLOCK = "flex h-11 w-max items-center gap-2 px-4 text-[15px] font-semibold whitespace-nowrap sm:h-16 sm:gap-3 sm:px-6 sm:text-[22px] lg:h-[70px] lg:px-7 lg:text-[25px]";

type World = { gather: (chosen: string[]) => void; destroy: () => void };

// Drops the blocks into the stage and keeps the page in step with the physics
async function createWorld(stage: HTMLElement, slots: HTMLElement): Promise<World> {
  const { Bodies, Body, Composite, Constraint, Engine } = (await import("matter-js")).default;
  const { width, height } = stage.getBoundingClientRect();
  const engine: Engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
  const wall = { isStatic: true, friction: 0.6 };
  Composite.add(engine.world, [
    Bodies.rectangle(width / 2, height + 100, width * 3, 200, wall),
    Bodies.rectangle(-100, 0, 200, height * 8, wall),
    Bodies.rectangle(width + 100, 0, 200, height * 8, wall),
  ]);

  const blocks = [...stage.querySelectorAll<HTMLElement>("[data-block]")].map((el, i) => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x = w / 2 + 12 + ((i * 0.618) % 1) * (width - w - 24);
    const body: Body = Bodies.rectangle(x, -h - i * h * 1.1, w, h, {
      chamfer: { radius: el.dataset.block === "tile" ? 14 : h / 2 - 1 },
      angle: ((i % 5) - 2) * 0.16, restitution: 0.32, friction: 0.35, frictionAir: 0.012,
    });
    gsap.set(el, { position: "absolute", left: 0, top: 0 });
    return { el, body, w, h, skill: el.dataset.skill!, held: false, flight: null as gsap.core.Tween | null };
  });
  Composite.add(engine.world, blocks.map((b) => b.body));

  const tick = (_time: number, elapsed: number) => {
    const { top, bottom } = stage.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) return;
    // Two short steps per frame keep the pile steady
    const step = Math.min(elapsed, 32) / 2;
    Engine.update(engine, step);
    Engine.update(engine, step);
    for (const { el, body, w, h } of blocks) {
      el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
    }
  };
  tick(0, 0);
  gsap.ticker.add(tick);

  // Drag and throw with a mouse. Touch is left alone so phones can scroll past.
  let grip: Constraint | null = null;
  const point = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const down = (e: PointerEvent) => {
    const el = (e.target as Element).closest("[data-block]");
    const block = blocks.find((b) => b.el === el);
    if (!block || block.held || e.pointerType !== "mouse") return;
    e.preventDefault();
    const at = point(e);
    grip = Constraint.create({
      pointA: at, bodyB: block.body, stiffness: 0.12, damping: 0.1, length: 0,
      pointB: { x: at.x - block.body.position.x, y: at.y - block.body.position.y },
    });
    Composite.add(engine.world, grip);
  };
  const move = (e: PointerEvent) => { if (grip) grip.pointA = point(e); };
  const up = () => {
    if (grip) Composite.remove(engine.world, grip);
    grip = null;
  };
  stage.addEventListener("pointerdown", down);
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);

  return {
    // Chosen skills fly to their places in the row; the others drop back into the pile
    gather(chosen) {
      up();
      const box = stage.getBoundingClientRect();
      for (const block of blocks) {
        const { body } = block;
        block.flight?.kill();
        const place = chosen.indexOf(block.skill);
        if (place < 0) {
          if (!block.held) continue;
          block.held = false;
          Body.setStatic(body, false);
          body.collisionFilter.mask = -1;
          Body.setVelocity(body, { x: (Math.random() - 0.5) * 8, y: -3 });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
          continue;
        }
        const slot = slots.children[place].getBoundingClientRect();
        block.held = true;
        Body.setStatic(body, true);
        body.collisionFilter.mask = 0;
        const from = { x: body.position.x, y: body.position.y, angle: body.angle };
        const progress = { t: 0 };
        const to = {
          x: slot.left - box.left + slot.width / 2,
          y: slot.top - box.top + slot.height / 2,
          angle: Math.round(from.angle / (Math.PI * 2)) * Math.PI * 2,
        };
        block.flight = gsap.to(progress, {
          t: 1, duration: 0.85, delay: place * 0.06, ease: "back.out(1.3)",
          onUpdate: () => {
            Body.setPosition(body, { x: from.x + (to.x - from.x) * progress.t, y: from.y + (to.y - from.y) * progress.t });
            Body.setAngle(body, from.angle + (to.angle - from.angle) * progress.t);
          },
        });
      }
    },
    destroy() {
      gsap.ticker.remove(tick);
      blocks.forEach(({ flight }) => flight?.kill());
      stage.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      blocks.forEach(({ el }) => el.removeAttribute("style"));
      Engine.clear(engine);
    },
  };
}

export function Roles() {
  const stage = useRef<HTMLDivElement>(null);
  const slots = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const role = active === null ? null : roles[active];
  const latest = useRef<string[]>([]);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      let gone = false;
      let run = 0;
      const start = async () => {
        const mine = ++run;
        world.current?.destroy();
        world.current = null;
        const made = await createWorld(stage.current!, slots.current!);
        if (gone || mine !== run) return made.destroy();
        world.current = made;
        made.gather(latest.current);
      };
      let width = 0;
      const resize = new ResizeObserver(([entry]) => {
        if (!width || entry.contentRect.width === width) return;
        width = entry.contentRect.width;
        start();
      });
      const trigger = ScrollTrigger.create({
        trigger: stage.current, start: "top 75%", once: true,
        onEnter: () => { width = stage.current!.clientWidth; start(); },
      });
      resize.observe(stage.current!);
      return () => {
        gone = true;
        trigger.kill();
        resize.disconnect();
        world.current?.destroy();
        world.current = null;
      };
    });
  }, { scope: stage });

  useGSAP(() => {
    latest.current = role?.skills ?? [];
    world.current?.gather(latest.current);
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-piece]", { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 });
    });
  }, { scope: stage, dependencies: [active], revertOnUpdate: true });

  const tab = (label: string, index: number | null) => (
    <button
      key={label}
      type="button"
      aria-pressed={active === index}
      onClick={() => setActive(index)}
      className="min-h-11 cursor-pointer rounded-full px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-brand-soft aria-pressed:bg-brand-deep aria-pressed:text-white sm:px-5 sm:text-[17px]"
    >
      {label}
    </button>
  );

  return (
    <>
      <div role="group" aria-label="Show skills for" className="mt-8 flex flex-wrap gap-1">
        {tab("All skills", null)}
        {roles.map((r, i) => tab(r.short, i))}
      </div>
      <div ref={stage} className="relative mt-6 flex h-[750px] flex-col overflow-hidden rounded-[28px] bg-navy text-white select-none sm:h-[680px] lg:h-[660px] sm:rounded-[36px]">
        <div aria-live="polite" className={`grid gap-6 p-6 sm:p-10 lg:gap-12 ${role?.learner ? "lg:grid-cols-[1fr_290px]" : ""}`}>
          <div>
            <h3 key={role?.name ?? "all"} data-piece className="text-[2.1rem] leading-[1.05] font-semibold tracking-[-.035em] sm:text-[3.5rem]">
              {role ? role.name : `${skills.length} skills to hire for`}
            </h3>
            {!role && <p data-piece className="mt-4 text-lg text-brand-soft sm:text-xl">Pick a role to pull out the skills it needs.</p>}
            {role && <p className="sr-only">Skills: {role.skills.join(", ")}</p>}
            {/* Holds the space the chosen blocks fly to. Shown as is when motion is off. */}
            <div ref={slots} aria-hidden className="mt-6 flex flex-wrap gap-2 motion-safe:invisible sm:mt-8 sm:gap-3">
              {role?.skills.map((skill) => <span key={skill} className={`${BLOCK} ${look(skill)}`}><SkillFace skill={skill} /></span>)}
            </div>
          </div>
          {role?.learner && (
            <div data-piece className="flex items-start gap-4 lg:block">
              {portraits[role.learner.name] && (
                <Image src={portraits[role.learner.name]} alt="" className="size-14 shrink-0 rounded-full bg-brand-soft object-cover object-top sm:size-20" />
              )}
              <p className="text-[15px] leading-normal sm:text-lg lg:mt-4">
                <span className="block font-semibold">{role.learner.name}</span>
                <span className="block text-brand-sky">{role.learner.role}</span>
                <span className="mt-1.5 block sm:mt-2">{role.learner.built}</span>
              </p>
            </div>
          )}
        </div>
        <ul aria-label="All skills" className="mt-auto flex flex-wrap gap-2 p-6 sm:gap-3 sm:p-10">
          {skills.map((skill) => {
            const chosen = role?.skills.includes(skill);
            return (
              <li
                key={skill}
                data-block={ICONS[skill] ? "tile" : "pill"}
                data-skill={skill}
                className={`${BLOCK} ${look(skill)} transition-[opacity] duration-500 ${chosen ? "z-10 motion-reduce:hidden" : "cursor-grab active:cursor-grabbing"} ${role && !chosen ? "opacity-25" : ""}`}
              >
                <SkillFace skill={skill} />
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
