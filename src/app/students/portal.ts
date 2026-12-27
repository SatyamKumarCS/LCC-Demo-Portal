"use server";

import * as backend from "@/lib/portal-backend";

export async function register(id: string, going: boolean) {
  return backend.setRegistration(String(id), going === true);
}
export async function signIn(email: string) {
  return backend.signIn(String(email));
}
export async function saveProfile(profile: { batch: number; college: string; email?: string }) {
  return backend.saveProfile(profile);
}
export async function forgetStudent() {
  await backend.forgetStudent();
}
