import "./ButtonGroup.css";
import { createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";

/** The group's orientation, so a separator with no orientation of its own divides along the group (a vertical
    line in a horizontal group, a horizontal line in a vertical one) instead of always claiming "vertical".
    Defaults to "horizontal" outside a group, so a separator used on its own renders instead of throwing. */
const ButtonGroupContext = /* @__PURE__ */ createContext<() => "horizontal" | "vertical">(() => "horizontal");

/** Only "vertical" is vertical: any other value (an unknown string, an empty string, a non-string) reads as the
    default, so no class or `data-orientation` with no stylesheet is ever drawn. */
const orientationOf = (value: unknown): "horizontal" | "vertical" => (value === "vertical" ? "vertical" : "horizontal");

/** A usable accessible name: a string with non-blank text, trimmed. Anything else (blank, a number, null) reads as none. */
const usableName = (value: unknown): string | undefined =>
  (typeof value === "string" && value.trim() ? value.trim() : undefined);

export interface ButtonGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Layout direction. Any other value reads as "horizontal". Default "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Accessible name for the group. A blank or non-string name draws no `aria-label`. */
  label?: string;
}

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, "orientation", "label", "class", "aria-label");
  const o = () => orientationOf(props.orientation);
  // `label` wins; a direct `aria-label` still names the group when `label` is blank or absent.
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]);
  return (
    <ButtonGroupContext value={o}>
      <div
        {...rest}
        role="group"
        aria-label={name()}
        data-orientation={o()}
        class={["ds-btn-group", `ds-btn-group--${o()}`, props.class]}
      />
    </ButtonGroupContext>
  );
}

export interface ButtonGroupSeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Line direction. Any other value reads as the enclosing group's; defaults to the enclosing group's: "vertical" in a horizontal group, "horizontal" in a vertical one. */
  orientation?: "horizontal" | "vertical";
}

export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const rest = omit(props, "orientation", "class");
  const group = useContext(ButtonGroupContext);
  // A divider crosses the group's main axis: vertical in a horizontal group, horizontal in a vertical one.
  // Outside a group, as before, it is vertical.
  const orientation = () => props.orientation === "horizontal" || props.orientation === "vertical"
    ? props.orientation
    : group?.() === "vertical" ? "horizontal" : "vertical";
  return (
    <div
      {...rest}
      role="separator"
      aria-orientation={orientation()}
      class={["ds-btn-group__separator", props.class]}
    />
  );
}
