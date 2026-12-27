import type { StaticImageData } from "next/image";
import jigyasu from "@/assets/results/jigyasu-kalyan.webp";
import karan from "@/assets/results/karan-chhillar.webp";
import { batches } from "./site";

type Tip = { text: string; href: string; action: string };

// What each academic year should focus on, first year first. These tips are our suggestions: check them with the placement team.
export const yearGuide: { title: string; tips: Tip[]; fact?: string }[] = [
  { title: "Build your base", tips: [
    { text: "Finish DSA Milestone M1 before you start anything harder.", href: "/students/milestones?domain=dsa", action: "Open DSA" },
    { text: "Watch how learners got into Summer of Code.", href: "/students/community", action: "Watch stories" },
    { text: "Start a resume now and add to it as you build.", href: "/students/resume", action: "Open resume" },
  ] },
  { title: "Get your first internship", tips: [
    { text: "Pick one role and practise the skills it asks for.", href: "/students/preparation", action: "Pick a role" },
    { text: "Put two projects on your resume that you can explain.", href: "/students/resume", action: "Open resume" },
    { text: "Apply early. Most internships close within weeks.", href: "/students/jobs", action: "See openings" },
  ], fact: `${batches.map((b) => `${b.rate}% of ${b.name} at ${b.campus}`).join(" and ")} were in paid internships by their second year.` },
  { title: "Aim for a bigger internship", tips: [
    { text: "Reach the later milestones in the domain you want to work in.", href: "/students/milestones", action: "See milestones" },
    { text: "Read interview and assessment notes from placed students.", href: "/students/community", action: "Read notes" },
    { text: "Ask an alum at a company you like how they got in.", href: "/students/alumni", action: "Find alumni" },
  ] },
  { title: "Land your full-time role", tips: [
    { text: "Match your resume to each job before you apply.", href: "/students/resume", action: "Open resume" },
    { text: "Check the board for full-time roles every few days.", href: "/students/jobs", action: "See openings" },
    { text: "Ask alumni about offers, teams and first months.", href: "/students/alumni", action: "Find alumni" },
  ] },
];

// Learners to look up to. They show under the year their batch is in now, so they move up with it.
export const roleModels: { name: string; batch: number; text: string; photo: StaticImageData }[] = [
  { name: "Jigyasu Kalyan", batch: 2024, text: "Google intern", photo: jigyasu },
  { name: "Karan Chhillar", batch: 2024, text: "Google intern", photo: karan },
];
