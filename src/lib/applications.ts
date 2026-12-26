import { createSaved } from "@/lib/saved";

// Jobs a student has applied to, by job id. Kept in this browser, so the placement team can't see them yet.
export type Application = { at: number; resume: string };
export const applications = createSaved<Record<string, Application>>("lcc-applications", {});
export const useApplications = applications.use;
export const apply = (id: string, resume: string) => applications.write({ ...applications.read(), [id]: { at: Date.now(), resume } });
export const withdraw = (id: string) => applications.write(Object.fromEntries(Object.entries(applications.read()).filter(([key]) => key !== id)));
