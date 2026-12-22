import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Paper.css";
import { cleanClass } from "./sanitize";

export type PaperVariant = "elevation" | "outlined";

export interface PaperProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** "elevation" shades the surface with a shadow (see `elevation`); "outlined" draws only a border and ignores `elevation`. Default "elevation"; any other value reads as "elevation". */
  variant?: PaperVariant;
  /** Shadow strength, 0–24 (MUI's scale). Default 1; non-numbers read as 1, non-integers floor, out-of-range values clamp. Ignored by `variant="outlined"`. */
  elevation?: number;
  /** Square corners instead of the `--ds-radius-lg` round. Default false; only boolean `true` counts. */
  square?: boolean;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const variants = ["elevation", "outlined"] as const;

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

/**
 * A plain elevated surface: a `<div>` with the surface background and a shadow
 * (or, `outlined`, a border), and nothing else — no title, footer, padding or
 * link behaviour. The library counterpart of MUI's Paper, and the bare surface
 * `Card` builds on: use `Card` for titled, grouped content, and `Paper` when the
 * elevation itself is the point (dialog bodies, floating panels, grouped
 * controls). Degenerate props read as defaults: an unknown `variant` is
 * `"elevation"`, a non-number `elevation` is 1, and only boolean `true`
 * counts for `square`.
 */
export function Paper(props: PaperProps) {
  const rest = omit(props, "variant", "elevation", "square", "class", "children");
  const variant = () => oneOf(variants, props.variant, "elevation");
  const elevation = () =>
    typeof props.elevation !== "number" || !Number.isFinite(props.elevation)
      ? 1
      : Math.min(24, Math.max(0, Math.floor(props.elevation)));
  /** Shadow step: 0 none, 1–2 small, 3–8 medium, 9–24 large — the only shadows the tokens define. */
  const elevStep = () => (elevation() === 0 ? 0 : elevation() <= 2 ? 1 : elevation() <= 8 ? 2 : 3);
  return (
    <div
      {...rest}
      data-elevation={elevation()}
      class={[
        "ds-paper",
        `ds-paper--variant-${variant()}`,
        variant() === "elevation" && `ds-paper--elev-${elevStep()}`,
        props.square === true && "ds-paper--square",
        cleanClass(props.class),
      ]}
    >
      {props.children}
    </div>
  );
}
