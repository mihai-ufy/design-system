import type { JSX } from "@solidjs/web";
import "./Skeleton.css";

export interface SkeletonProps {
  shape?: "text" | "rect" | "circle";
  /** CSS width or number (px). */
  width?: string | number;
  /** CSS height or number (px). */
  height?: string | number;
  /** Disable the shimmer animation. */
  static?: boolean;
  class?: string;
}

const px = (v?: string | number) => (typeof v === "number" ? `${v}px` : v);

/** Placeholder block shown while content loads. Decorative: hidden from assistive tech. */
export function Skeleton(props: SkeletonProps) {
  const style = (): JSX.CSSProperties => ({
    "--ds-skeleton-width": px(props.width),
    "--ds-skeleton-height": px(props.height),
  });
  return (
    <span
      aria-hidden="true"
      class={`ds-skeleton ds-skeleton--${props.shape ?? "text"}${props.static ? " ds-skeleton--static" : ""}${props.class ? " " + props.class : ""}`}
      style={style()}
    />
  );
}
