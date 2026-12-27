import type { Fill } from "@/components/ui/tile";

export type AchievementId = "google" | "emergent" | "icpc" | "worldquant" | "nasa" | "gsoc";

// Shown as panels on the home page (all but the last) and as a wall on the achievements page.
// Facts come from the public Newton School of Technology website. Each one has a picture in achievement-art.tsx.
export const achievements: { id: AchievementId; name: string; kind: string; fill: Fill; figure: string; text: string; note?: string }[] = [
  { id: "google", name: "Google", kind: "Careers", fill: "sky", figure: "2 interns", text: "Jigyasu Kalyan and Karan Chhillar secured internships at Google.", note: "Both are from the Batch of 2024." },
  { id: "emergent", name: "Emergent", kind: "Careers", fill: "amber", figure: "11 interns", text: "at one of the country’s fastest-growing AI startups, with 5M+ users across 190+ countries.", note: "Emergent reached $100M ARR in 8 months, as featured in Business Wire." },
  { id: "icpc", name: "ICPC Prelims 2026", kind: "Contest", fill: "deep", figure: "Rank 17", text: "for our top team, out of 3,883. Last year it was 523.", note: "Four teams made India’s top 100, the seventh most of any college." },
  { id: "worldquant", name: "WorldQuant IQC 2026", kind: "Contest", fill: "brick", figure: "India #4", text: "on our first attempt at this global quant finance contest.", note: "National finalists: Satvik Prasad and Sudeshhna Behera." },
  { id: "nasa", name: "NASA", kind: "Contest", fill: "ink", figure: "2 teams", text: "selected for global judging, from entries across 167 nations.", note: "One dot for each nation. The amber one is us." },
  { id: "gsoc", name: "Google Summer of Code", kind: "Open source", fill: "white", figure: "12 learners", text: "secured internships, each earning a stipend of up to ₹2.5 lakh." },
];

export const rank = { now: 17, before: 523, of: 3883 };
