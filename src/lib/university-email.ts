import { collegeDomains } from "@/content/site";
import { sessionStart } from "@/lib/academic-year";

// What a university email says about a student. "asha.rao2024@nst.rishihood.edu.in" gives batch 2024 at
// Rishihood University: the name, the year their batch began, then the college, which differs. A part it doesn't say is left out. The name comes from nameFrom in student.ts.
export const cleanEmail = (email: string) => email.replace(/\s+/g, "").toLowerCase();

export function readEmail(email: string, now: number): { batch?: number; college?: string } {
  const [user = "", host = ""] = cleanEmail(email).split("@");
  const labels = host.split(".");
  const latest = sessionStart(now);
  const digits = user.match(/(?:20)?(\d{2})$/)?.[1];
  const batch = digits ? 2000 + Number(digits) : 0;
  return {
    ...(batch <= latest && batch >= latest - 3 && { batch }),
    college: collegeDomains.find(([label]) => labels.includes(label))?.[1],
  };
}
