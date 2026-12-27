import type { CSSProperties } from "react";
import { RoleGlyph, ROLE_TONES } from "@/components/site/role-glyph";
import { roles } from "@/content/site";

const SHAPES = ["rounded-[24%]", "tile-circle", "rounded-[24%]", "tile-arch", "tile-circle", "tile-leaf"];

// The role colours, with a stronger blue for Frontend: its own is too pale on the page ground
const TONES = ROLE_TONES.with(3, "--color-brand-deep");

// Six role tiles drop into their open slots while the role names roll past.
// With a `label` it is a small version, for waits inside a page. Styles are in globals.css.
export function RoleLoader({ lead = "Getting you ready for", label }: { lead?: string; label?: string }) {
  return (
    <div className="role-loader flex flex-col items-center gap-7 text-center">
      <ul aria-hidden className={`grid ${label ? "grid-cols-6 gap-1.5" : "grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3"}`}>
        {roles.map((role, i) => (
          <li key={role.name} className={`tile-slot grid aspect-square ${SHAPES[i]} ${label ? "w-10" : "w-[84px] lg:w-24"}`}>
            <span
              style={{ "--i": i, "--tone": `var(${TONES[i]})` } as CSSProperties}
              className={`role-tile -m-[1.5px] grid place-items-center bg-(--tone) ${i === 3 ? "text-white" : ""} ${SHAPES[i]}`}
            >
              <span className={`block ${SHAPES[i] === "tile-leaf" ? "w-[44%]" : "w-[54%]"}`}><RoleGlyph index={i} /></span>
            </span>
          </li>
        ))}
      </ul>
      {label ? <p role="status" className="font-[550]">{label}</p> : (
        <div>
          <p role="status" className="lead">{lead}<span className="sr-only"> your next role</span></p>
          <div aria-hidden className="role-names title mt-1 font-semibold tracking-[-.04em]">
            <ul className="motion-reduce:hidden">
              {/* The first name comes again at the end, so the roll has no seam */}
              {[...roles, roles[0]].map((role, i) => <li key={i}>{role.short}</li>)}
            </ul>
            <p className="motion-safe:hidden">your next role</p>
          </div>
        </div>
      )}
    </div>
  );
}
