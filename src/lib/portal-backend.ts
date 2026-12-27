import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";
import { sampleActivities, sampleDomains, sampleProfile } from "@/content/portal";
import { campuses, site } from "@/content/site";
import { sessionStart, yearOf } from "@/lib/academic-year";
import { isOpen, type Portal, type PortalResult, type Profile } from "@/lib/portal-types";
import { cleanEmail, readEmail } from "@/lib/university-email";

// Everything the student pages know about a student's milestones, contests and events comes through here.
//
// TODO: connect the Newton portal. That needs its API and real sign-in, so that a student can only read
// their own record. Then replace the sample data and the cookies in `read`, `setRegistration` and
// `saveProfile` with calls to it. The pages only use the shapes in portal-types.ts, so they stay as they are.
//
// Until then, a student's registrations and profile are kept in cookies on their own device.
const REGISTRATIONS = "lcc-registrations";
const PROFILE = "lcc-profile";
const OPTIONS = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 } as const;
const OFF = { error: "Milestones and contests aren’t open yet." };

const Registrations = z.record(z.string(), z.number());
const ProfileShape = z.object({ batch: z.number().int(), college: z.enum(campuses.map(([name]) => name)), email: z.email().max(254).optional(), unsure: z.array(z.enum(["batch", "college"])).optional() });

async function saved<T>(name: string, shape: z.ZodType<T>, empty: T) {
  try {
    return shape.parse(JSON.parse((await cookies()).get(name)?.value ?? ""));
  } catch {
    return empty; // nothing saved, or it was changed by hand
  }
}

async function read(): Promise<Portal> {
  const profile = await saved(PROFILE, ProfileShape, sampleProfile);
  const mine = await saved(REGISTRATIONS, Registrations, {});
  const year = yearOf(profile.batch, Date.now());
  return {
    student: { ...profile, year },
    domains: sampleDomains,
    activities: sampleActivities.filter((a) => a.years.includes(year) || mine[a.id]).map((a) => ({ ...a, registeredAt: mine[a.id] })),
    sample: true,
  };
}

export async function getPortal(): Promise<PortalResult> {
  return site.studentPreview ? { portal: await read() } : OFF;
}

// Registers a student for a contest or event, or cancels. The rules are checked here, on the server's clock.
export async function setRegistration(id: string, going: boolean): Promise<PortalResult> {
  if (!site.studentPreview) return OFF;
  const activity = sampleActivities.find((a) => a.id === id);
  if (!activity) return { error: "This one is no longer listed. Refresh the page." };
  if (!isOpen(activity, Date.now())) return { error: going ? "Registration has closed." : "It’s too late to cancel here. Tell the placement team." };
  const portal = await read();
  if (going && !activity.years.includes(portal.student.year)) return { error: "This one isn’t for your year." };

  const mine = Object.fromEntries(portal.activities.flatMap((a) => (a.registeredAt && a.id !== id ? [[a.id, a.registeredAt]] : [])));
  if (going) mine[id] = Date.now();
  (await cookies()).set(REGISTRATIONS, JSON.stringify(mine), OPTIONS);
  return { portal: await read() };
}

const store = async (profile: Profile) => (await cookies()).set(PROFILE, JSON.stringify(profile), OPTIONS);

// Fills in the profile from the email a student logs in with. This is not a check of who they are.
// Logging in again with the same email keeps what they changed: `same` says so.
export async function signIn(input: string): Promise<PortalResult & { same?: boolean }> {
  if (!site.studentPreview) return OFF;
  const email = z.email().max(254).safeParse(cleanEmail(input)).data;
  const before = await saved<Profile | null>(PROFILE, ProfileShape, null);
  if (email && before?.email === email) return { portal: await read(), same: true };
  const { batch, college } = readEmail(email ?? "", Date.now());
  await store({
    batch: batch ?? sampleProfile.batch, college: college ?? sampleProfile.college, email,
    unsure: [...(batch ? [] : ["batch" as const]), ...(college ? [] : ["college" as const])],
  });
  return { portal: await read() };
}

export async function saveProfile(input: unknown): Promise<PortalResult> {
  if (!site.studentPreview) return OFF;
  const profile = ProfileShape.safeParse(input);
  const latest = sessionStart(Date.now());
  if (!profile.success || profile.data.batch > latest || profile.data.batch < latest - 3) return { error: "Check the email, batch and college." };
  const { batch, college, email } = profile.data;
  await store({ batch, college, email });
  return { portal: await read() };
}

export async function forgetStudent() {
  const jar = await cookies();
  jar.delete(REGISTRATIONS);
  jar.delete(PROFILE);
}
