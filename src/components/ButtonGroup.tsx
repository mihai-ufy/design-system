import "./ButtonGroup.css";
import { createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

/** The group's orientation, so a separator with no orientation of its own divides along the group (a vertical
    line in a horizontal group, a horizontal line in a vertical one) instead of always claiming "vertical". */
const ButtonGroupContext = createContext<() => "horizontal" | "vertical">();

export interface ButtonGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Accessible name for the group. */
  label?: string;
}

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, "orientation", "label", "class");
  const o = () => props.orientation ?? "horizontal";
  return (
    <ButtonGroupContext value={o}>
      <div
        {...rest}
        role="group"
        aria-label={props.label}
        data-orientation={o()}
        class={["ds-btn-group", `ds-btn-group--${o()}`, props.class]}
      />
    </ButtonGroupContext>
  );
}

export interface ButtonGroupSeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Line direction. Defaults to the enclosing group's: "vertical" in a horizontal group, "horizontal" in a vertical one. */
  orientation?: "horizontal" | "vertical";
}

export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const rest = omit(props, "orientation", "class");
  const group = useContext(ButtonGroupContext);
  // A divider crosses the group's main axis: vertical in a horizontal group, horizontal in a vertical one.
  // Outside a group, as before, it is vertical.
  const orientation = () => props.orientation ?? (group?.() === "vertical" ? "horizontal" : "vertical");
  return (
    <div
      {...rest}
      role="separator"
      aria-orientation={orientation()}
      class={["ds-btn-group__separator", props.class]}
    />
  );
}
