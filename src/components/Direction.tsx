import "./Direction.css";
import { createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

export type Direction = "ltr" | "rtl";

const DirectionContext = /* @__PURE__ */ createContext<() => Direction>(() => "ltr");

/**
 * Returns an accessor for the nearest DirectionProvider's direction, "ltr" outside any provider. It doesn't read `dir`
 * attributes, so `<html dir="rtl">` alone still gives "ltr".
 */
export function useDirection(): () => Direction {
  return useContext(DirectionContext);
}

export interface DirectionProviderProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "dir"> {
  /** Text direction for the subtree. Default: a parent provider's direction (not an ancestor's `dir` attribute), else "ltr". */
  direction?: Direction;
}

/**
 * Sets `dir` on a wrapper div and provides the direction to `useDirection()` below it; portaled overlays (menus,
 * popovers, tooltips, dialogs) read it to mirror themselves outside the wrapper. `class` and other attributes (`lang`,
 * `id`...) go on the wrapper, which is `display: contents`: it draws no box of its own.
 */
export function DirectionProvider(props: DirectionProviderProps) {
  const parent = useDirection();
  const rest = omit(props, "direction", "class", "children");
  const dir = () => props.direction ?? parent();
  return (
    <DirectionContext value={dir}>
      <div {...rest} dir={dir()} class={["ds-direction", props.class]}>
        {props.children}
      </div>
    </DirectionContext>
  );
}
