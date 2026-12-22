import type { JSX } from "@solidjs/web";
import "./Skeleton.css";

export interface SkeletonProps {
  /** "text": a line (1em tall, small block margins); "rect": a block (80px tall); "circle": round (40px). Default "text"; any other value reads as "text". */
  shape?: "text" | "rect" | "circle";
  /** CSS width or number (px). Default 100% (circle: 40px). A non-finite or negative number, a blank or unusable string, reads as the default. */
  width?: string | number;
  /** CSS height or number (px). Default 1em (rect: 80px; circle: its width). A non-finite or negative number, a blank or unusable string, reads as the default. */
  height?: string | number;
  /** Turns off the shimmer, leaving a flat placeholder (as under reduced motion). Default false; only a real boolean turns it off. */
  static?: boolean;
  /** Extra class names on the <span>. */
  class?: string;
}

/**
 * A usable CSS dimension: a finite, non-negative number (px) or a length/percentage/calc()/var() string.
 * Anything else ("NaNpx", "-20px", "", "abc") would set a custom property whose substitution makes the
 * width/height declaration invalid at computed-value time, so the size silently collapses to auto —
 * a rect or circle with no height draws 0px tall.
 */
const dimension = (v: unknown): string | undefined => {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? `${v}px` : undefined;
  if (typeof v === "string") {
    const t = v.trim();
    return /^(?:\d*\.?\d+(?:px|%|em|rem|vh|vw|svh|svw|dvh|dvw|ch|ex|cm|mm|in|pt|pc|q)|calc\(.+\)|var\(.+\))$/i.test(t) ? t : undefined;
  }
  return undefined;
};

/** Placeholder shown while content loads: an empty aria-hidden <span>. It takes no other attributes. */
export function Skeleton(props: SkeletonProps) {
  // Unknown shapes have no stylesheet rule, so they would draw as an unstyled block under a class
  // nothing styles; read them as the default instead.
  const shape = () => (props.shape === "rect" || props.shape === "circle" ? props.shape : "text");
  const style = (): JSX.CSSProperties => ({
    "--ds-skeleton-width": dimension(props.width),
    "--ds-skeleton-height": dimension(props.height),
  });
  return (
    <span
      aria-hidden="true"
      class={["ds-skeleton", `ds-skeleton--${shape()}`, props.static === true && "ds-skeleton--static", typeof props.class === "string" && props.class.trim() ? props.class.trim() : undefined]}
      style={style()}
    />
  );
}
