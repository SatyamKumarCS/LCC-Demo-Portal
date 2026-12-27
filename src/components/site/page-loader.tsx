"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { openNow } from "@/components/motion/on-open";
import { RoleLoader } from "@/components/ui/role-loader";

// Covers the page when someone opens the site, then slides away. It lives in the root layout, so moving
// between pages doesn't bring it back. Student pages have their own. A click, tap or key skips it.
export function PageLoader() {
  const student = usePathname().startsWith("/students");
  const [show, setShow] = useState(!student);

  useEffect(() => {
    if (!show) return;
    addEventListener("pointerdown", openNow);
    addEventListener("keydown", openNow);
    return () => {
      removeEventListener("pointerdown", openNow);
      removeEventListener("keydown", openNow);
    };
  }, [show]);

  if (!show) return null;
  return (
    <div aria-hidden className="page-loader" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setShow(false); }}>
      <RoleLoader lead="Learners ready for" />
    </div>
  );
}
