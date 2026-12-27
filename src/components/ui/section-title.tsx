import type { ReactNode } from "react";

// Handwritten label with the section's headline under it
export function SectionTitle({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="hand -rotate-2 origin-left">{label}</p>
      <h2 data-title className="title mt-4">{children}</h2>
    </div>
  );
}
