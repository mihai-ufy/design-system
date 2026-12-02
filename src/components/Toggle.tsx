import "./Toggle.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { useControllable } from "./useControllable";

export interface ToggleProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  variant?: "default" | "outline";
  size?: "sm" | "md" | "lg";
  onChange?: (pressed: boolean) => void;
}

/** A two-state button (bold, mute, pin). Use aria-label when the content is only an icon. */
export function Toggle(props: ToggleProps) {
  const rest = omit(props, "pressed", "defaultPressed", "variant", "size", "onChange", "onClick", "class");
  const [pressed, setPressed] = useControllable(() => props.pressed, props.defaultPressed ?? false, (v) => props.onChange?.(v));
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={pressed() ? "true" : "false"}
      class={["ds-toggle", `ds-toggle--${props.variant ?? "default"}`, `ds-toggle--${props.size ?? "md"}`, props.class]}
      onClick={(e) => {
        callHandler(props.onClick, e);
        setPressed(!pressed());
      }}
    />
  );
}
