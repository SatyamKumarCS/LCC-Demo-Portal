import { createSaved } from "@/lib/saved";

// The role a student is preparing for, and the skills they have ticked off
export const prep = createSaved<{ role: string; done: string[] }>("lcc-prep", { role: "", done: [] });
export const usePrep = prep.use;
