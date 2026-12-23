import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Badge.css";

export interface BadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Color treatment. Default "neutral". */
  tone?: "neutral" | "info" | "success" | "warning" | "danger" | "solid" | "outline";
  /** Padding and font size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Monospace font, for versions and counts. Default false. */
  mono?: boolean;
}

const tones = ["neutral", "info", "success", "warning", "danger", "solid", "outline"] as const;
const sizes = ["sm", "md", "lg"] as const;

export function Badge(props: BadgeProps) {
  const rest = omit(props, "tone", "size", "mono", "class", "children");
  // Unknown tones/sizes have no stylesheet rule, so they would draw unstyled under a class nothing styles;
  // read them as the defaults, as in Note and Chip.
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "neutral");
  const size = () => ((sizes as readonly string[]).includes(props.size ?? "") ? props.size : "md");
  return (
    <span
      {...rest}
      class={["ds-badge", `ds-badge--${tone()}`, `ds-badge--${size()}`, props.mono === true && "ds-badge--mono", props.class]}
    >
      {props.children}
    </span>
  );
}
