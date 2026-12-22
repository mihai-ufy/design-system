import "./AspectRatio.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface AspectRatioProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Width / height ratio, e.g. 16 / 9. A non-finite, non-positive or non-number value reads as 1, and the ratio clamps to 1/16…16. */
  ratio?: number;
}

/** A usable ratio: a finite number above 0, clamped to 1/16…16 so a stray 0.001 or 1000 cannot explode the page; anything else reads as 1. */
const ratio = (r: unknown): number => (typeof r === "number" && Number.isFinite(r) && r > 0 ? Math.min(16, Math.max(1 / 16, r)) : 1);

export function AspectRatio(props: AspectRatioProps) {
  const rest = omit(props, "ratio", "class", "style", "children");
  // The ratio reaches the CSS as a variable, merged into a string or object `style` the way Text does: a string
  // style used to be dropped outright, and a `--ds-aspect-ratio` in the caller's style used to win over `ratio`.
  const style = () => {
    const r = ratio(props.ratio);
    return typeof props.style === "string" ? `${props.style};--ds-aspect-ratio:${r}` : { ...props.style, "--ds-aspect-ratio": String(r) };
  };
  return (
    <div
      {...rest}
      class={["ds-aspect-ratio", props.class]}
      style={style()}
    >
      {props.children}
    </div>
  );
}
