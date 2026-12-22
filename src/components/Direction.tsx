import "./Direction.css";
import { createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

export type Direction = "ltr" | "rtl";

/** A class value with no degenerate entries: only non-blank strings count (string or array, as in `Separator`). A number such as `class={123}` draws no class at all. */
function cleanClass(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClass(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}
/** A non-blank string, or undefined: a blank or non-string `id`, `title` or `aria-label` draws nothing. */
const usable = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

const DirectionContext = /* @__PURE__ */ createContext<() => Direction>(() => "ltr");

/**
 * Returns an accessor for the nearest DirectionProvider's direction, "ltr" outside any provider. It doesn't read `dir`
 * attributes, so `<html dir="rtl">` alone still gives "ltr".
 */
export function useDirection(): () => Direction {
  return useContext(DirectionContext);
}

export interface DirectionProviderProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "dir"> {
  /** Text direction for the subtree. Default: a parent provider's direction (not an ancestor's `dir` attribute), else "ltr". Any other value reads as unset, so it inherits the same way. */
  direction?: Direction;
}

/**
 * Sets `dir` on a wrapper div and provides the direction to `useDirection()` below it; portaled overlays (menus,
 * popovers, tooltips, dialogs) read it to mirror themselves outside the wrapper. `class` and other attributes (`lang`,
 * `id`...) go on the wrapper, which is `display: contents`: it draws no box of its own.
 */
export function DirectionProvider(props: DirectionProviderProps) {
  const parent = useDirection();
  // A forwarded `role` must not land on the wrapper: it is display: contents, so it draws no box
  // and gives assistive tech nothing to name. `dir` and `class` are set explicitly below.
  const rest = omit(props, "direction", "class", "children", "role");
  // Only "rtl" and "ltr" are directions. Anything else ("auto", "RTL", "", a number) used to land
  // verbatim on `dir` and in useDirection(), where consumers only know the two; read it as unset
  // and inherit instead, so a degenerate value never poisons the subtree.
  const dir = (): Direction => (props.direction === "rtl" ? "rtl" : props.direction === "ltr" ? "ltr" : parent());
  return (
    <DirectionContext value={dir}>
      <div
        {...rest}
        // Explicit after `rest`: a forwarded `dir` never overrides the computed one, and a
        // blank or non-string `id`/`title`/`aria-label` draws nothing.
        dir={dir()}
        id={usable(props.id)}
        title={usable(props.title)}
        aria-label={usable(props["aria-label"])}
        class={["ds-direction", cleanClass(props.class)]}
      >
        {props.children}
      </div>
    </DirectionContext>
  );
}
