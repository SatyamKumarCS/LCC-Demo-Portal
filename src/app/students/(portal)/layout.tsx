import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PortalFrame } from "@/components/portal/portal-frame";
import { site } from "@/content/site";

export const metadata: Metadata = { robots: { index: false } };

export default function PortalLayout({ children }: { children: ReactNode }) {
  // Hidden on the live site until sign-in is real. Then check the student's session here.
  if (!site.studentPreview) notFound();
  return <PortalFrame>{children}</PortalFrame>;
}
