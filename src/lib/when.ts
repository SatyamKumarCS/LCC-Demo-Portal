// Dates and times on India's calendar
const ZONE = { timeZone: "Asia/Kolkata" } as const;
const show = (at: string | number, how: Intl.DateTimeFormatOptions) => new Date(at).toLocaleString("en-IN", { ...ZONE, ...how });

export const dateKey = (at: string | number) => new Date(at).toLocaleDateString("en-CA", ZONE); // "2027-01-04"
export const shortDay = (at: string | number) => show(at, { weekday: "short", day: "numeric", month: "short" });
export const clock = (at: string | number) => show(at, { hour: "numeric", minute: "2-digit", hour12: true });
export const dayNumber = (at: string | number) => show(at, { day: "numeric" });
export const monthShort = (at: string | number) => show(at, { month: "short" });
