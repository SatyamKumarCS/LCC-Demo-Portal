"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// PageMotion looks for parts that only some pages have
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, SplitText, useGSAP };

// Motion runs only inside these queries, so the unanimated page is always the finished one
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const WIDE_MOTION = `${MOTION} and (min-width: 1024px)`;
