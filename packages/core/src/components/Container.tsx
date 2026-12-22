import "./Container.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass } from "./sanitize";

export interface ContainerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Cap the width at a breakpoint and center the container. `false` (the default) is fluid: full width with gutters only.
   *  Any other value reads as `false`. This system has no `xs` width token (breakpoints start at `sm`). */
  maxWidth?: "sm" | "md" | "lg" | "xl" | false;
  /** No horizontal gutter padding. Only boolean `true` counts. Default false. */
  disableGutters?: boolean;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A page-width wrapper, MUI's Container in this system: a `<div>` that fills its parent, keeps a
 * `--ds-grid-gutter` gutter on both sides and — when `maxWidth` names a breakpoint — stops growing and
 * centers itself at that width. Degenerate props read as defaults: an unknown `maxWidth` is fluid and
 * only boolean `true` counts for `disableGutters`.
 */
export function Container(props: ContainerProps) {
  const rest = omit(props, "maxWidth", "disableGutters", "class", "children");
  // A known breakpoint name, or undefined: unknown values have no stylesheet rule, so they read as fluid.
  const maxWidth = (): "sm" | "md" | "lg" | "xl" | undefined =>
    typeof props.maxWidth === "string" && (["sm", "md", "lg", "xl"] as const).includes(props.maxWidth as "sm" | "md" | "lg" | "xl") ? props.maxWidth : undefined;
  return (
    <div
      {...rest}
      data-max-width={maxWidth()}
      class={["ds-container", maxWidth() && `ds-container--max-${maxWidth()}`, props.disableGutters === true && "ds-container--no-gutters", cleanClass(props.class)]}
    >
      {props.children}
    </div>
  );
}
