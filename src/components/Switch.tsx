import { createUniqueId } from "solid-js";
import "./Switch.css";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { onFormReset } from "./formReset";

export interface SwitchProps {
  /** Visible text in a `<label for>` (also the input's aria-labelledby): the accessible name; clicking it toggles the switch. */
  label: JSX.Element;
  /** On state (controlled): a press only calls onChange, and the input keeps this value until you change it. */
  checked?: boolean;
  /** On state when uncontrolled, and the state a form reset returns to. Default false. */
  defaultChecked?: boolean;
  /** Disables the input (it leaves the Tab order) and dims the whole control. Default false. */
  disabled?: boolean;
  /** Track, thumb and label text size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Form field name; the form posts `name=on` while the switch is on and nothing while it is off. */
  name?: string;
  /** Called with the new state when the user toggles it, and when a form reset changes it (uncontrolled). */
  onChange?: (checked: boolean) => void;
  /** Class for the root element. */
  class?: string;
  /** Tooltip text for the whole control (the `title` attribute of the root element). */
  title?: string;
}

/**
 * A native `<input type="checkbox" role="switch">` (visually hidden) with a styled track and thumb drawn next to it.
 * Keyboard (Space), form posting and the checked state assistive tech reads come from the browser; a click on the
 * track focuses and clicks the input.
 */
export function Switch(props: SwitchProps) {
  const id = `ds-switch-${createUniqueId()}`;
  const [checked, setChecked] = useControllable(() => props.checked, props.defaultChecked ?? false, (v) => props.onChange?.(v));
  let input!: HTMLInputElement;
  // Form reset: back to defaultChecked (reported through onChange, as a click would be); a controlled input keeps the prop.
  onFormReset(() => input, () => {
    const v = props.checked ?? props.defaultChecked ?? false;
    if (v !== checked()) setChecked(v);
    input.checked = v;
  });
  const state = () => ({
    "data-checked": checked() ? "" : undefined,
    "data-disabled": props.disabled ? "" : undefined,
  });
  return (
    <div class={["ds-switch", `ds-switch--${props.size ?? "md"}`, props.class]} title={props.title} {...state()}>
      <input
        ref={input}
        id={id}
        type="checkbox"
        role="switch"
        class="ds-switch__input"
        checked={checked()}
        disabled={props.disabled}
        name={props.name}
        aria-labelledby={`${id}-label`}
        onChange={(e) => {
          const next = e.currentTarget.checked;
          // Controlled: the DOM keeps the prop's value until the parent updates it.
          if (props.checked !== undefined) e.currentTarget.checked = props.checked;
          setChecked(next);
        }}
      />
      <span class="ds-switch__control" aria-hidden="true" {...state()} onClick={() => { input.focus({ preventScroll: true }); input.click(); }}>
        <span class="ds-switch__thumb" {...state()} />
      </span>
      <label id={`${id}-label`} for={id} class="ds-switch__label">{props.label}</label>
    </div>
  );
}
