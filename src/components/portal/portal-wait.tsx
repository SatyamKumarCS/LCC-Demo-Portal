"use client";

import { RoleLoader } from "@/components/ui/role-loader";
import { loadPortal } from "@/lib/portal";

// While the student's record loads, or when it couldn't be
export function PortalWait({ error, className = "" }: { error: string; className?: string }) {
  return (
    <div className={`grid min-h-[300px] place-items-center p-card p-6 ${className}`}>
      {error
        ? <div role="alert" className="grid max-w-[44ch] justify-items-center gap-4 text-center leading-6"><p>{error}</p><button type="button" onClick={loadPortal} className="p-btn">Try again</button></div>
        : <RoleLoader label="Loading your milestones and events" />}
    </div>
  );
}
