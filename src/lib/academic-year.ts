// A new academic year starts in July
const FIRST_MONTH = 7;

// The year whose July opened the current academic year, on India's calendar
export function sessionStart(now: number) {
  const [year, month] = new Date(now).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).split("-").map(Number);
  return month >= FIRST_MONTH ? year : year - 1;
}
// Batch 2024 is in year 3 from July 2026. 5 means graduated.
export const yearOf = (batch: number, now: number) => Math.min(Math.max(sessionStart(now) - batch + 1, 1), 5);
export const batchName = (batch: number) => `Batch ${batch}-${batch + 4}`;
export const yearName = (year: number) => ["First year", "Second year", "Third year", "Fourth year"][year - 1] ?? "Graduated";
