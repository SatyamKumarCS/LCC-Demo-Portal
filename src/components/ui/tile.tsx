import type { CSSProperties, ReactNode } from "react";

export type Shape = "square" | "circle" | "arch" | "leaf" | "quarter" | "triangle" | "cut" | "slot";
export type Fill = "brand" | "deep" | "sky" | "amber" | "brick" | "ink" | "white" | "none";

export const SHAPES: Record<Shape, string> = {
  square: "", circle: "tile-circle", arch: "tile-arch", leaf: "tile-leaf",
  quarter: "tile-quarter", triangle: "tile-triangle", cut: "tile-cut", slot: "tile-slot",
};
export const FILLS: Record<Fill, string> = {
  brand: "bg-brand", deep: "bg-brand-deep", sky: "bg-sky", amber: "bg-amber", brick: "bg-brick", ink: "bg-ink", white: "bg-white", none: "",
};

// One flat tile from the shape kit. `turn` rotates the shape in quarter turns and leaves its content upright.
export function Tile({ shape = "square", fill = "none", turn = 0, className = "", style, children }: {
  shape?: Shape; fill?: Fill; turn?: number; className?: string; style?: CSSProperties; children?: ReactNode;
}) {
  return (
    <span className={`relative block aspect-square overflow-hidden ${SHAPES[shape]} ${FILLS[fill]} ${className}`} style={turn ? { ...style, rotate: `${turn * 90}deg` } : style}>
      {children && <span className="absolute inset-0 grid place-items-center" style={turn ? { rotate: `${turn * -90}deg` } : undefined}>{children}</span>}
    </span>
  );
}
