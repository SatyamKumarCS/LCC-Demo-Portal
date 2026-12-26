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

export const skills = [...new Set(roles.flatMap((r) => r.skills))];

// Tools with a logo are white tiles; the rest are pills in the brand colours
const PILLS = ["bg-brand text-white", "bg-amber text-navy", "bg-brand-soft text-navy"];
const plain = skills.filter((s) => !ICONS[s]);
export const look = (skill: string) =>
  ICONS[skill] ? "rounded-2xl bg-white text-ink" : `rounded-full ${PILLS[plain.indexOf(skill) % PILLS.length]}`;

export function SkillFace({ skill }: { skill: string }) {
  return (
    <>
      {ICONS[skill] && <Image src={ICONS[skill]} alt="" draggable={false} className="size-5 sm:size-8" />}
      {skill}
    </>
  );
}
