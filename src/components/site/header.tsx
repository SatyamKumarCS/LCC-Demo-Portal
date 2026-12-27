"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { nstLogo } from "@/content/images";
import { nav, site } from "@/content/site";

const links = nav.filter((n) => n.inHeader);

export function Header() {
  const [active, setActive] = useState("");

  // Underline the section currently being read.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? "" : current));
        }
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    for (const { id } of links) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 lg:max-xl:gap-x-2">
        <a href="#top" className="flex h-[66px] min-w-0 flex-1 basis-0 items-center gap-3 lg:flex-none lg:basis-auto">
          <span className="rounded-[10px] bg-brand-deep px-2.5 py-2 leading-none font-bold text-white sm:hidden">{site.short}</span>
          <Image src={nstLogo} alt={site.college} className="hidden h-8 w-auto sm:block" />
          <span className="text-[15px] leading-tight font-semibold max-sm:sr-only sm:border-l sm:border-line sm:py-1.5 sm:pl-3 sm:whitespace-nowrap">
            {site.name}
          </span>
        </a>
        <nav
          aria-label="On this page"
          className="order-last -mx-5 flex w-[calc(100%+40px)] sm:gap-1 lg:max-xl:gap-0 overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:order-none lg:mx-0 lg:w-auto lg:p-0"
        >
          {links.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? "true" : undefined}
              className="shrink-0 rounded-full px-2.5 py-2 sm:px-3 lg:px-2 xl:px-4 text-[15px] lg:max-xl:text-[14px] font-medium text-slate hover:text-ink aria-[current]:bg-brand-mist aria-[current]:text-brand-deep"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href={site.studentLoginUrl} className="btn min-h-11 border border-brand-deep px-4 text-[15px] whitespace-nowrap text-brand-deep hover:bg-brand-mist sm:px-5 lg:max-xl:px-4">Student login</Link>
          <a href="#hire" className="btn btn-brand min-h-11 px-4 text-[15px] whitespace-nowrap sm:px-5 lg:max-xl:px-4">Hire from us</a>
        </div>
      </div>
    </header>
  );
}
