"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { nstLogo } from "@/content/images";
import { nav, site } from "@/content/site";

const links = nav.filter((n) => n.inHeader);
const sectionOf = (href: string) => href.split("#")[1] ?? "";

// Calls back with the id of the marked section that a thin line across the screen is inside
function watch(targets: Element[], line: string, change: (el: Element | null) => void) {
  let current: Element | null = null;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) current = target;
      else if (current === target) current = null;
    }
    change(current);
  }, { rootMargin: line });
  targets.forEach((t) => observer.observe(t));
  return () => observer.disconnect();
}

export function Header() {
  const path = usePathname();
  const [active, setActive] = useState("");
  const [compact, setCompact] = useState(false);
  const [dark, setDark] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setCompact(scrollY > 60);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    const sections = links.flatMap(({ href }) => document.getElementById(sectionOf(href)) ?? []);
    const stopActive = watch(sections, "-30% 0px -69% 0px", (el) => setActive(el?.id ?? ""));
    const stopDark = watch([...document.querySelectorAll("[data-nav=dark]")], "-46px 0px -94% 0px", (el) => setDark(!!el));
    return () => { removeEventListener("scroll", onScroll); stopActive(); stopDark(); };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-[clamp(8px,2.3vw,40px)] pt-3">
      <div
        data-dark={dark || undefined}
        className={`group/nav pointer-events-auto mx-auto flex h-[62px] items-center justify-between gap-4 rounded-full border pr-2 pl-5 backdrop-blur-md transition-[max-width,background-color,border-color,color] duration-700 ease-place ${compact ? "max-w-[960px]" : "max-w-[1440px]"} ${dark ? "border-white/30 bg-ink/70 text-white" : "border-ink/25 bg-paper/80"}`}
      >
        <Link href="/" className="flex min-h-11 items-center gap-3">
          <Image src={nstLogo} alt={site.college} className={`h-7 w-auto max-sm:hidden ${dark ? "brightness-0 invert" : ""}`} />
          <span className="text-[15px] leading-tight font-semibold sm:border-l sm:border-current/25 sm:py-1 sm:pl-3">
            <span className={compact ? "sr-only" : "max-sm:sr-only lg:max-xl:sr-only"}>{site.name}</span>
            <span aria-hidden className={compact ? "" : "sm:max-lg:hidden xl:hidden"}>{site.short}</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex max-lg:hidden">
          {links.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={path === n.href ? "page" : active && active === sectionOf(n.href) ? "true" : undefined}
              className="relative px-3 py-2.5 text-[15px] font-medium whitespace-nowrap after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-400 hover:after:scale-x-100 aria-[current]:after:scale-x-100 xl:px-4 xl:after:inset-x-4"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href={site.studentLoginUrl} className="px-2 py-2.5 text-[15px] font-medium whitespace-nowrap underline-offset-4 hover:underline max-lg:hidden">Student login</Link>
          <ArrowLink href="/#enquiry" light={dark}>Hire from us</ArrowLink>
          <button type="button" popoverTarget="site-menu" aria-label="Menu" className="grid size-11 cursor-pointer place-items-center lg:hidden">
            <svg aria-hidden viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.8"><path d="M2 7h16M2 13h16" /></svg>
          </button>
        </div>
      </div>

      <div ref={menu} id="site-menu" popover="auto" className="fixed inset-x-2 top-[84px] m-0 w-auto rounded-[28px] bg-ink p-6 text-white backdrop:bg-ink/30">
        <nav aria-label="Menu" className="grid">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => menu.current?.hidePopover()} className="border-b border-white/15 py-3 text-2xl font-semibold tracking-tight">{n.label}</Link>
          ))}
          <Link href={site.studentLoginUrl} className="pt-4 pb-1 text-2xl font-semibold tracking-tight text-sky">Student login</Link>
        </nav>
      </div>
    </header>
  );
}
