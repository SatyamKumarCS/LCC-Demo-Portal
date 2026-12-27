"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { SectionTitle } from "@/components/ui/section-title";
import { FILLS } from "@/components/ui/tile";
import { achievements } from "@/content/achievements";
import { AchievementArt } from "./achievement-art";

const panels = achievements.slice(0, 5);
const HEADER = 96;

// Five panels, one of them open. Point at one or press it to open it.
export function Achievements() {
  const [open, setOpen] = useState(0);

  // In a column, a panel closing above pulls this one up. Scroll along if it would leave the screen.
  const press = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    const panel = e.currentTarget.parentElement!;
    const above = panel.parentElement!.children[open] as HTMLElement;
    if (open < i && above.offsetTop < panel.offsetTop) {
      const top = panel.getBoundingClientRect().top - (above.offsetHeight - panel.offsetHeight);
      if (top < HEADER) scrollBy({ top: top - HEADER });
    }
    setOpen(i);
  };

  return (
    <section id="achievements" className="band wrap">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionTitle label="out in the world">Where our learners<br />show up</SectionTitle>
        <ArrowLink href="/achievements">See every achievement</ArrowLink>
      </div>
      <div className="panels-hold mt-[clamp(36px,5vw,72px)]">
        <ul className="panels">
          {panels.map((a, i) => (
            <li
              key={a.id}
              data-open={open === i || undefined}
              // Only side by side: in a column, opening on hover would move panels under the pointer
              onPointerEnter={(e) => { if (e.pointerType === "mouse" && matchMedia("(min-width: 64rem)").matches) setOpen(i); }}
              className={`panel ${FILLS[a.fill]} ${a.fill === "deep" || a.fill === "ink" ? "text-white" : ""}`}
            >
              <button type="button" aria-expanded={open === i} aria-controls={`panel-${a.id}`} onClick={(e) => press(e, i)} className="panel-tab">
                <span className="panel-name">{a.name}</span>
                <span className="shout panel-short">{a.figure}</span>
              </button>
              <div id={`panel-${a.id}`} className="panel-body">
                <h3 className="text-base font-semibold sm:text-lg">{a.name}</h3>
                <p style={{ "--fit": 150 / a.figure.length } as CSSProperties} className="shout panel-figure">{a.figure}</p>
                <div className="panel-text">
                  <p className="lead font-medium">{a.text}</p>
                  <p className="mt-3 leading-normal">{a.note}</p>
                </div>
                <div className="panel-art"><AchievementArt id={a.id} /></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
