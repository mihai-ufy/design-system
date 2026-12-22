import "./LoadingDots.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface LoadingDotsProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Dot size: 3px, 4px or 6px. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /**
   * Accessible name of the status element: its `aria-label`, which an `aria-label` attribute can't override
   * when `label` is given. A blank name reads as "Loading", and a direct `aria-label` names it when
   * `label` is blank or absent. Default "Loading".
   */
  label?: string;
}

const sizes = ["sm", "md", "lg"] as const;

/** A usable accessible name: a string with something in it, as given. */
const usableName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

/** Three blinking dots in a span with `role="status"` (a `role` attribute can't override it); children are ignored. */
export function LoadingDots(props: LoadingDotsProps) {
  const rest = omit(props, "size", "label", "class", "children", "aria-label");
  // Unknown sizes have no stylesheet rule, so they would draw at the fallback size under a class
  // nothing styles; read them as the default instead.
  const size = () => ((sizes as readonly string[]).includes(props.size ?? "") ? props.size : "md");
  // `label` wins; a direct `aria-label` still names the status when `label` is blank or absent.
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]) ?? "Loading";
  return (
    <span {...rest} role="status" aria-label={name()} class={["ds-loading-dots", `ds-loading-dots--${size()}`, props.class]}>
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
    </span>
  );
}
