import "./AspectRatio.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface AspectRatioProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Width / height ratio, e.g. 16 / 9. */
  ratio?: number;
}

export function AspectRatio(props: AspectRatioProps) {
  const rest = omit(props, "ratio", "class", "style", "children");
  return (
    <div
      {...rest}
      class={["ds-aspect-ratio", props.class]}
      style={{ ...(typeof props.style === "object" ? props.style : {}), "--ds-aspect-ratio": String(props.ratio ?? 1) }}
    >
      {props.children}
    </div>
  );
}
