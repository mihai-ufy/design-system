import type { JSX } from "@solidjs/web";
import "./Skeleton.css";

export interface SkeletonProps {
  /** "text": a line (1em tall, small block margins); "rect": a block (80px tall); "circle": round (40px). Default "text". */
  shape?: "text" | "rect" | "circle";
  /** CSS width or number (px). Default 100% (circle: 40px). */
  width?: string | number;
  /** CSS height or number (px). Default 1em (rect: 80px; circle: its width). */
  height?: string | number;
  /** Turns off the shimmer, leaving a flat placeholder (as under reduced motion). Default false. */
  static?: boolean;
  /** Extra class names on the <span>. */
  class?: string;
}

const px = (v?: string | number) => (typeof v === "number" ? `${v}px` : v);

/** Placeholder shown while content loads: an empty aria-hidden <span>. It takes no other attributes. */
export function Skeleton(props: SkeletonProps) {
  const style = (): JSX.CSSProperties => ({
    "--ds-skeleton-width": px(props.width),
    "--ds-skeleton-height": px(props.height),
  });
  return (
    <span
      aria-hidden="true"
      class={["ds-skeleton", `ds-skeleton--${props.shape ?? "text"}`, props.static && "ds-skeleton--static", props.class]}
      style={style()}
    />
  );
}
