"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import googleG from "@/assets/results/google-g.svg";
import { StudentBadge } from "@/components/portal/student-badge";
import { CtaParts } from "@/components/ui/arrow-link";
import { RoleLoader } from "@/components/ui/role-loader";
import { site } from "@/content/site";
import { signIn } from "@/app/students/portal";
import { batchName, yearName, yearOf } from "@/lib/academic-year";
import { useNow } from "@/lib/now";
import { change } from "@/lib/portal";
import { nameFrom, setStudentName } from "@/lib/student";
import { cleanEmail, readEmail } from "@/lib/university-email";

gsap.registerPlugin(useGSAP);

const WELCOME = 2300; // milliseconds: long enough for all six roles to land once

export function StudentLogin() {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [hidden, setHidden] = useState(false); // the badge turns round while a password is typed
  const [notice, setNotice] = useState(false);
  const [entering, setEntering] = useState(false);

  const name = nameFrom(email);
  const now = useNow();
  const { batch, college } = readEmail(email, now);
  const found = [batch && `${yearName(yearOf(batch, now))}, ${batchName(batch)}`, college].filter(Boolean).join(", ");

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-row]", { y: 22, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" });
    });
  }, { scope: root });

  useEffect(() => {
    if (!entering) return;
    router.prefetch("/students/overview");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => router.push("/students/overview"), still ? 0 : WELCOME);
    return () => clearTimeout(timer);
  }, [entering, router]);
  // Next keeps this page's state after leaving. Reset it, or coming back would log in again.
  useEffect(() => () => setEntering(false), []);

  // TODO: replace with the real sign-in. Only the email goes to our server, to fill in the profile. The password goes nowhere.
  const enter = () => {
    if (!site.studentPreview) return setNotice(true);
    // Google will give us the email once it is connected. Until then both ways in need it typed.
    if (!(document.getElementById("email") as HTMLInputElement).reportValidity()) return;
    setEntering(true);
    change(async () => {
      const result = await signIn(email);
      if (!("same" in result)) setStudentName(name);
      return result;
    });
  };
  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    enter();
  };

  return (
    <>
    <main ref={root} inert={entering} className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <StudentBadge name={name} detail={batch ? batchName(batch) : ""} turned={hidden} />

      <div className="flex flex-col px-5 py-8 sm:px-10 lg:py-10">
        <Link href="/" className="inline-flex min-h-11 items-center self-start font-semibold text-brand-deep underline-offset-4 hover:underline">Back to home</Link>
        <div className="mx-auto my-auto w-full max-w-[420px] py-6">
          <h1 data-row className="text-[clamp(2.4rem,5vw,3.5rem)]">Student login</h1>
          <p data-row className="mt-3 text-lg text-slate">Log in to apply to companies hiring from NST.</p>

          {site.studentPreview && (
            <p data-row className="mt-6 rounded-2xl bg-brand-mist px-5 py-4 leading-relaxed">
              <strong className="font-semibold">This is a demo.</strong> Log in with <span className="font-semibold wrap-anywhere">{site.demoEmail}</span> and any made-up password. Please don’t type a real one.
            </p>
          )}
          <button data-row type="button" onClick={enter} className="mt-8 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#8793a3] bg-white font-semibold transition-colors hover:border-ink">
            <Image src={googleG} alt="" className="size-5" />
            Continue with Google
          </button>
          <p data-row className="my-6 flex items-center gap-4 text-slate before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use your email</p>

          <form onSubmit={submit} className="grid gap-5">
            <div data-row>
              <label htmlFor="email" className="mb-2 block font-semibold">College email</label>
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => { setEmail(cleanEmail(e.target.value)); setNotice(false); }} aria-describedby="email-found" className="field" />
              <p id="email-found" className="mt-2 min-h-6 text-[15px] leading-6 text-slate">{found || "Your name, batch and college are filled in from it."}</p>
            </div>
            <div data-row>
              <label htmlFor="password" className="mb-2 block font-semibold">Password</label>
              <div className="relative">
                <input
                  id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required
                  onFocus={() => setHidden(true)} onBlur={() => setHidden(false)} className="field pr-20"
                />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 min-w-16 cursor-pointer rounded-r-[14px] px-4 font-semibold text-brand-deep">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <button data-row type="submit" className="cta justify-self-start"><CtaParts>Log in</CtaParts></button>
          </form>

          <div role="status">
            {notice && (
              <p ref={(el) => el?.scrollIntoView({ block: "nearest" })} className="mt-5 scroll-mb-6 rounded-2xl bg-warn-soft px-5 py-4 leading-relaxed">
                Student accounts aren’t open yet, so you can’t log in today. You can still <Link href="/#roles" className="font-semibold text-brand-deep underline underline-offset-4">see the skills each role needs</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
    {entering && <div className="fixed inset-0 z-50 grid animate-[loader-in_.3s] place-items-center bg-paper px-5"><RoleLoader lead={`Hi ${name.split(" ")[0] || "there"}. Getting you ready for`} /></div>}
    </>
  );
}
