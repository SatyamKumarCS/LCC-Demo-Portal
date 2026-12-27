import Link from "next/link";
import type { ReactNode } from "react";

export function Arrow({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 14 14" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
      <path d="M3 11 11 3M4.5 3H11v6.5" />
    </svg>
  );
}

// The two parts of a main button. Goes inside any link or button with the `cta` class.
export function CtaParts({ children }: { children: ReactNode }) {
  return (
    <>
      <span aria-hidden><Arrow /></span>
      <span>{children}</span>
    </>
  );
}

export function ArrowLink({ href, light, className = "", children }: { href: string; light?: boolean; className?: string; children: ReactNode }) {
  return <Link href={href} className={`cta ${light ? "cta-light" : ""} ${className}`}><CtaParts>{children}</CtaParts></Link>;
}
