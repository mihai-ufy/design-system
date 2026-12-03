import { omit, createContext, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "./Button";
import { callHandler } from "./callHandler";
import "./InputGroup.css";

const GroupContext = /* @__PURE__ */ createContext<{ disabled: () => boolean; invalid: () => boolean }>();
const useGroup = () => useContext(GroupContext);

export interface InputGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Disables the contained input/textarea/buttons and dims the group. */
  disabled?: boolean;
  /** Marks the group (and its input) as invalid; shows the danger border and ring. */
  invalid?: boolean;
}

export function InputGroup(props: InputGroupProps) {
  const rest = omit(props, "disabled", "invalid", "class", "children");
  return (
    <GroupContext value={{ disabled: () => !!props.disabled, invalid: () => !!props.invalid }}>
      <div
        role="group"
        {...rest}
        data-disabled={props.disabled ? "" : undefined}
        data-invalid={props.invalid ? "" : undefined}
        class={["ds-input-group", props.class]}
      >
        {props.children}
      </div>
    </GroupContext>
  );
}

export interface InputGroupAddonProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Which side of the input the addon sits on. */
  align?: "start" | "end";
}

export function InputGroupAddon(props: InputGroupAddonProps) {
  const rest = omit(props, "align", "class", "children", "onClick");
  const align = () => props.align ?? "start";
  // Clicking the addon's empty space focuses the group's input, like clicking inside a text field.
  const onClick: JSX.EventHandler<HTMLDivElement, MouseEvent> = (e) => {
    if (!e.target.closest("button, a, input, textarea")) e.currentTarget.parentElement?.querySelector<HTMLElement>("input, textarea")?.focus();
    callHandler(props.onClick, e);
  };
  return (
    <div
      {...rest}
      data-align={align()}
      class={["ds-input-group__addon", `ds-input-group__addon--${align()}`, props.class]}
      onClick={onClick}
    >
      {props.children}
    </div>
  );
}

export interface InputGroupInputProps extends JSX.InputHTMLAttributes<HTMLInputElement> {}

export function InputGroupInput(props: InputGroupInputProps) {
  const rest = omit(props, "class", "disabled");
  const g = useGroup();
  return (
    <input
      {...rest}
      disabled={props.disabled || g?.disabled()}
      aria-invalid={g?.invalid() ? "true" : props["aria-invalid"]}
      class={["ds-input-group__control", props.class]}
    />
  );
}

export interface InputGroupTextareaProps extends JSX.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function InputGroupTextarea(props: InputGroupTextareaProps) {
  const rest = omit(props, "class", "disabled");
  const g = useGroup();
  return (
    <textarea
      {...rest}
      disabled={props.disabled || g?.disabled()}
      aria-invalid={g?.invalid() ? "true" : props["aria-invalid"]}
      class={["ds-input-group__control ds-input-group__textarea", props.class]}
    />
  );
}

export interface InputGroupTextProps extends JSX.HTMLAttributes<HTMLSpanElement> {}

export function InputGroupText(props: InputGroupTextProps) {
  const rest = omit(props, "class");
  return <span {...rest} class={["ds-input-group__text", props.class]} />;
}

export type InputGroupButtonProps = ButtonProps;

export function InputGroupButton(props: InputGroupButtonProps) {
  const rest = omit(props, "variant", "size", "class", "disabled");
  const g = useGroup();
  return (
    <Button
      {...rest}
      variant={props.variant ?? "ghost"}
      size={props.size ?? "sm"}
      disabled={props.disabled || g?.disabled()}
      class={["ds-input-group__button", props.class]}
    />
  );
}
