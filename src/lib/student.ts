import { createSaved } from "@/lib/saved";

// The student's name, remembered in this browser until real accounts exist.
const saved = createSaved("lcc-student", "");
export const useStudentName = saved.use;
export const setStudentName = saved.write;

export const initialsOf = (name: string) => name.split(" ").map((n) => n[0]).join("").slice(0, 2);

const COLOURS = ["bg-brand-deep text-white", "bg-navy text-white", "bg-amber text-navy", "bg-[#0b7a5b] text-white"];
// The same name always gets the same colour
export const colourOf = (name: string) => COLOURS[[...name].reduce((sum, c) => (sum * 131 + c.charCodeAt(0)) % 7919, 0) % COLOURS.length];

// "asha.rao2024@college.edu" becomes "Asha Rao"
export const nameFrom = (email: string) =>
  email.split("@")[0].replace(/\d+/g, "").split(/[._-]+/).filter(Boolean).slice(0, 3)
    .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase()).join(" ");
