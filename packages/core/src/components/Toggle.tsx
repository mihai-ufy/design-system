import "./Toggle.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { useControllable } from "./useControllable";

export interface ToggleProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** Pressed state; setting it makes the toggle controlled. */
  pressed?: boolean;
  /** Initial state when uncontrolled. Default false. */
  defaultPressed?: boolean;
  /** "outline" adds a border. Default "default"; any other value reads as "default". */
  variant?: "default" | "outline";
  /** Height and padding; sm and lg also set the font size (md inherits it). Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Called with the new state on each press, also when controlled. */
  onChange?: (pressed: boolean) => void;
}

/**
 * A two-state button (bold, mute, pin). Use aria-label when the content is only an icon. Other button attributes are
 * forwarded; `type` defaults to "button", and `onClick` runs before the state flips (preventDefault doesn't stop it).
 */
export function Toggle(props: ToggleProps) {
  const rest = omit(props, "pressed", "defaultPressed", "variant", "size", "onChange", "onClick", "class");
  const [pressed, setPressed] = useControllable(() => (typeof props.pressed === "boolean" ? props.pressed : undefined), props.defaultPressed === true, (v) => props.onChange?.(v));
  const variant = () => (props.variant === "outline" ? "outline" : "default");
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={pressed() ? "true" : "false"}
      class={["ds-toggle", `ds-toggle--${variant()}`, `ds-toggle--${size()}`, props.class]}
      onClick={(e) => {
        callHandler(props.onClick, e);
        setPressed(!pressed());
      }}
    />
  );
}
