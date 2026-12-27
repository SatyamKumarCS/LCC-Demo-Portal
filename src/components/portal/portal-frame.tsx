"use client";

import localFont from "next/font/local";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { ALUMNI, PortalHeader, SUPPORT } from "@/components/portal/portal-header";
import { site } from "@/content/site";
import { clearResumeDrafts, hasDraft, resumeSide } from "@/lib/resume-draft";
import { applications } from "@/lib/applications";
import { community } from "@/lib/community";
import { prep } from "@/lib/prep";
import { forgetStudent } from "@/app/students/portal";
import { forgetPortal, usePortal } from "@/lib/portal";
import { setStudentName } from "@/lib/student";

// The LaTeX look used on student resumes
const resumeFont = localFont({
  variable: "--font-resume",
  preload: false,
  src: [
    { path: "../../assets/fonts/cmu-serif-latin-500-normal.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/cmu-serif-latin-500-italic.woff2", weight: "400", style: "italic" },
    { path: "../../assets/fonts/cmu-serif-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
});

const TABS: { href: string; label: string; short?: string; icon: ReactNode }[] = [
  { href: "/students/overview", label: "Overview", icon: <><path d="M4 4h7v7H4zM13 13h7v7h-7z" /><circle cx="16.5" cy="7.5" r="3.5" /><path d="M4 20v-3.5a3.5 3.5 0 0 1 7 0V20z" /></> },
  { href: "/students/milestones", label: "Milestones", icon: <path d="M5 21V4M5 5h13l-3 4 3 4H5" /> },
  { href: "/students/resume", label: "Resume", icon: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h4" /></> },
  { href: "/students/jobs", label: "Job board", short: "Jobs", icon: <><rect x="3" y="7.5" width="18" height="12.5" rx="2.5" /><path d="M8.5 7.5V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5v2M3 13h18" /></> },
  { href: "/students/preparation", label: "Preparation", short: "Prepare", icon: <><path d="M12 5 2.5 9.5 12 14l9.5-4.5z" /><path d="M6.5 11.5V16c1.5 1.4 3.3 2 5.5 2s4-.6 5.5-2v-4.5M21.5 9.5V15" /></> },
  { href: "/students/community", label: "Community", icon: <><path d="M9 4h11v9h-2v3l-3.5-3H9z" /><path d="M6 9H4v8h2v3l3.5-3H14" /></> },
  ALUMNI,
];

// Everything around a student page: welcome bar on top, menu on the left (a bottom bar on phones).
export function PortalFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const warning = useRef<HTMLDialogElement>(null);

  // Each page opens at its top. (Links skip Next's own scrolling, which stops short on phones.)
  useEffect(() => { scrollTo({ top: 0, behavior: "instant" }); }, [path]);

  const registered = !!usePortal().portal?.activities.some((a) => a.registeredAt);

  const logOut = async () => {
    await forgetStudent().catch(() => {}); // the rest still goes if the server can’t be reached
    forgetPortal();
    clearResumeDrafts();
    prep.clear();
    applications.clear();
    community.clear();
    resumeSide.clear();
    setStudentName("");
    indexedDB?.deleteDatabase("lcc-student"); // PDFs kept by an earlier version of the site
    router.push(site.studentLoginUrl);
  };
  const askToLogOut = () => {
    if (registered || hasDraft() || prep.read().done.length || Object.keys(applications.read()).length || community.read().posts.length || community.read().comments.length) warning.current?.showModal();
    else logOut();
  };

  return (
    <div className={`portal ${resumeFont.variable} min-h-dvh pb-[70px] lg:grid lg:h-dvh lg:grid-cols-[240px_minmax(0,1fr)] lg:grid-rows-[64px_minmax(0,1fr)] lg:pb-0`}>
      <PortalHeader onLogOut={askToLogOut} />

      <div className="lg:relative lg:flex lg:flex-col lg:justify-between lg:overflow-y-auto">
        <nav aria-label="Student pages" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1 lg:border-0 lg:bg-transparent lg:p-3">
          {TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              scroll={false}
              aria-current={path === tab.href ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-center text-[11px] max-[350px]:text-[10px] leading-4 tracking-[-0.01em] text-slate transition-colors aria-[current]:font-semibold aria-[current]:text-ink lg:h-[46px] lg:flex-row lg:gap-3 lg:rounded-full lg:px-4 lg:text-left lg:text-[15px] lg:font-medium lg:text-ink lg:not-aria-[current]:hover:bg-white lg:aria-[current]:bg-ink lg:aria-[current]:text-white ${tab === ALUMNI ? "max-lg:hidden" : ""}`}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 p-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{tab.icon}</svg>
              {tab.short ? <><span aria-hidden className="lg:hidden">{tab.short}</span><span className="max-lg:sr-only">{tab.label}</span></> : tab.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Support" className="grid gap-1 p-3 max-lg:hidden">
          {SUPPORT.map((s) => (
            <Link
              key={s.href} href={s.href} scroll={false} aria-current={path === s.href ? "page" : undefined}
              className="flex h-[46px] items-center gap-3 rounded-full px-4 text-[15px] font-medium transition-colors not-aria-[current]:hover:bg-white aria-[current]:bg-ink aria-[current]:text-white"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 p-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{s.icon}</svg>
              {s.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* relative: screen-reader-only text is absolute, and must scroll in here, not stretch the page */}
      <main key={path} className="relative flex min-h-[calc(100dvh-134px)] min-w-0 flex-col lg:min-h-0 lg:overflow-y-auto lg:rounded-tl-[28px] lg:border-t lg:border-l lg:border-line">{children}</main>

      <dialog ref={warning} aria-labelledby="log-out-title" className="m-auto w-[min(92vw,460px)] rounded-xl p-6 text-ink backdrop:bg-navy/60">
        <h2 id="log-out-title" className="text-xl leading-7 font-[550]">Log out and delete your work?</h2>
        <p className="mt-2 text-slate">Your resumes, applications, event registrations, community posts and preparation progress are saved only in this browser. Logging out deletes them, and you can’t get them back.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => warning.current?.close()} className="p-btn p-btn-main">Stay logged in</button>
          <button type="button" onClick={logOut} className="p-btn text-bad">Log out and delete</button>
        </div>
      </dialog>
    </div>
  );
}

// The bar with the page's title
export function PageBar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-x-4 gap-y-3 px-5 pt-5 pb-3">
      <h1 className="text-[clamp(1.6rem,2.4vw,2rem)] leading-tight font-semibold tracking-[-0.035em]!">{title}</h1>
      {children}
    </div>
  );
}
