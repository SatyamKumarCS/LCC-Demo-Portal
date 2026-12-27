import Image from "next/image";
import css from "@/assets/skills/css.svg";
import html from "@/assets/skills/html5.svg";
import mongodb from "@/assets/skills/mongodb.svg";
import node from "@/assets/skills/nodedotjs.svg";
import prisma from "@/assets/skills/prisma.svg";
import python from "@/assets/skills/python.svg";
import react from "@/assets/skills/react.svg";
import { roles } from "@/content/site";

export const ICONS: Record<string, string> = {
  CSS: css, HTML: html, MongoDB: mongodb, "Node.js": node, Prisma: prisma, Python: python, React: react,
};

// Every skill on the wall. Mixed, so that related skills do not land in one heap.
export const skillsOf = (role: (typeof roles)[number]) => [...role.skills, ...role.more];
const every = [...new Set(roles.flatMap(skillsOf))];
export const skills = every.map((_, i) => every[(i * 29) % every.length]);

// Tools with a logo are white tiles; the rest are pills in the brand colours
const PILLS = ["bg-brand-deep text-white", "bg-amber text-ink", "bg-sky text-ink", "bg-brick text-ink"];
const plain = every.filter((s) => !ICONS[s]);
export const look = (skill: string) =>
  ICONS[skill] ? "rounded-lg bg-white text-ink" : `rounded-full ${PILLS[plain.indexOf(skill) % PILLS.length]}`;

export function SkillFace({ skill }: { skill: string }) {
  return (
    <>
      {ICONS[skill] && <Image src={ICONS[skill]} alt="" draggable={false} className="size-4 sm:size-6" />}
      {skill}
    </>
  );
}
