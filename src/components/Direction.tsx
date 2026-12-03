import "./Direction.css";
import { createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

export type Direction = "ltr" | "rtl";

const DirectionContext = /* @__PURE__ */ createContext<() => Direction>(() => "ltr");

/** Returns an accessor for the current text direction ("ltr" by default). */
export function useDirection(): () => Direction {
  return useContext(DirectionContext);
}

export interface DirectionProviderProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "dir"> {
  /** Text direction for the subtree. Inherits from a parent provider, else "ltr". */
  direction?: Direction;
}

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
