import { omit, createContext, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "./Button";
import { callHandler } from "./callHandler";
import "./InputGroup.css";
import { cleanClass } from "./sanitize";

/** A known member of `known`, else the first (the default) one: unknown enum props draw no unstyled class. */
const oneOf = <T extends string>(value: unknown, known: readonly T[]): T => known.includes(value as T) ? (value as T) : known[0];

const GroupContext = /* @__PURE__ */ createContext<{ disabled: () => boolean; invalid: () => boolean }>();
const useGroup = () => useContext(GroupContext);

export interface InputGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /**
   * Disables the InputGroupInput, InputGroupTextarea and InputGroupButton inside (not other controls) and dims the
   * group. Default false; only boolean `true` counts.
   */
  disabled?: boolean;
  /**
   * Danger border and focus ring; sets aria-invalid="true" on the InputGroupInput and InputGroupTextarea inside, in
   * place of their own. Default false; only boolean `true` counts.
   */
  invalid?: boolean;
}

/**
 * One bordered field holding an InputGroupInput or InputGroupTextarea and its addons, with one focus ring for all of
 * them. A div with role="group" unless you pass another role; other attributes (aria-label…) go on it.
 */
export function InputGroup(props: InputGroupProps) {
  const rest = omit(props, "disabled", "invalid", "class", "children");
  return (
    <GroupContext value={{ disabled: () => props.disabled === true, invalid: () => props.invalid === true }}>
      <div
        role="group"
        {...rest}
        data-disabled={props.disabled === true ? "" : undefined}
        data-invalid={props.invalid === true ? "" : undefined}
        class={["ds-input-group", cleanClass(props.class)]}
      >
        {props.children}
      </div>
    </GroupContext>
  );
}

export interface InputGroupAddonProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /**
   * Side of the control the addon sits on. With a textarea, addons are full-width rows instead: start above it, end
   * below. Default "start"; any other value reads as "start".
   */
  align?: "start" | "end";
  /**
   * The addon receives no pointer events: it does not focus the group's input or textarea on click, does not run its
   * onClick, and clicks pass through it. For decorative icons and text that must not steal focus. Default false; only
   * boolean `true` counts. (MUI InputAdornment `disablePointerEvents`.)
   */
  disablePointerEvents?: boolean;
}

/**
 * Text, icons or InputGroupButtons beside the control; place it directly inside InputGroup. A click on it focuses the
 * group's first input or textarea, as in a text field, unless it lands on a button, link, input or textarea inside;
 * onClick runs after, on every click. With `disablePointerEvents`, the addon receives no pointer events at all: no
 * focus, no onClick. Other attributes go on the div.
 */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const rest = omit(props, "align", "disablePointerEvents", "class", "children", "onClick");
  const align = () => oneOf(props.align, ["start", "end"] as const);
  const noPointerEvents = () => props.disablePointerEvents === true;
  const onClick: JSX.EventHandler<HTMLDivElement, MouseEvent> = (e) => {
    if (noPointerEvents()) return;
    if (!e.target.closest("button, a, input, textarea")) e.currentTarget.parentElement?.querySelector<HTMLElement>("input, textarea")?.focus();
    callHandler(props.onClick, e);
  };
  return (
    <div
      {...rest}
      data-align={align()}
      data-disable-pointer-events={noPointerEvents() ? "" : undefined}
      class={["ds-input-group__addon", `ds-input-group__addon--${align()}`, cleanClass(props.class)]}
      onClick={onClick}
    >
      {props.children}
    </div>
  );
}

export interface InputGroupInputProps extends JSX.InputHTMLAttributes<HTMLInputElement> {}

/**
 * The group's borderless input; input attributes go on it. Disabled when it or the group is; aria-invalid="true" when
 * the group is invalid, otherwise its own aria-invalid.
 */
export function InputGroupInput(props: InputGroupInputProps) {
  const rest = omit(props, "class", "disabled");
  const g = useGroup();
  return (
    <input
      {...rest}
      disabled={props.disabled === true || g?.disabled()}
      aria-invalid={g?.invalid() ? "true" : props["aria-invalid"]}
      class={["ds-input-group__control", cleanClass(props.class)]}
    />
  );
}

export interface InputGroupTextareaProps extends JSX.TextareaHTMLAttributes<HTMLTextAreaElement> {}

/**
 * The group's borderless textarea (at least 64px tall, resizes vertically); textarea attributes go on it. Disabled
 * and aria-invalid as InputGroupInput.
 */
export function InputGroupTextarea(props: InputGroupTextareaProps) {
  const rest = omit(props, "class", "disabled");
  const g = useGroup();
  return (
    <textarea
      {...rest}
      disabled={props.disabled === true || g?.disabled()}
      aria-invalid={g?.invalid() ? "true" : props["aria-invalid"]}
      class={["ds-input-group__control ds-input-group__textarea", cleanClass(props.class)]}
    />
  );
}

export interface InputGroupTextProps extends JSX.HTMLAttributes<HTMLSpanElement> {}

/** Muted text for an addon: a prefix, unit or character count. Stays on one line unless the group is too narrow, then it breaks inside the addon. Other attributes go on the span. */
export function InputGroupText(props: InputGroupTextProps) {
  const rest = omit(props, "class");
  return <span {...rest} class={["ds-input-group__text", cleanClass(props.class)]} />;
}

export type InputGroupButtonProps = ButtonProps;

/** A Button for an addon: variant "ghost" and size "sm" unless you pass others (unknown values read as those
 * defaults, not Button's); disabled when it or the group is; only boolean `true` counts for `disabled`. */
export function InputGroupButton(props: InputGroupButtonProps) {
  const rest = omit(props, "variant", "size", "class", "disabled");
  const g = useGroup();
  return (
    <Button
      {...rest}
      variant={oneOf(props.variant, ["ghost", "primary", "secondary", "danger"] as const)}
      size={oneOf(props.size, ["sm", "md", "lg"] as const)}
      disabled={props.disabled === true || g?.disabled()}
      class={["ds-input-group__button", cleanClass(props.class)]}
    />
  );
}
