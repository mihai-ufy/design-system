import { createEffect, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Checkbox.css";
import { Icon } from "../icons/Icon";
import { check, minus } from "../icons/glyphs";
import { useControllable } from "./useControllable";
import { onFormReset } from "./formReset";

export interface CheckboxProps {
  /** Visible text in a `<label for>`: the input's accessible name; clicking it toggles the checkbox. */
  label: JSX.Element;
  /** Smaller muted text under the label, linked to the input with aria-describedby. */
  description?: JSX.Element;
  /** Checked state (controlled): a press only calls onChange, and the input keeps this value until you change it. */
  checked?: boolean;
  /** Checked state when uncontrolled, and the state a form reset returns to. Default false. */
  defaultChecked?: boolean;
  /** Mixed state (the native `indeterminate` flag): shows a dash instead of the check. A click keeps it set while this is true. Default false. */
  indeterminate?: boolean;
  /** Disables the input and dims the whole control. Default false. */
  disabled?: boolean;
  /** Native `required` on the input. Default false. */
  required?: boolean;
  /** Error style; sets aria-invalid on the input. Default false. */
  invalid?: boolean;
  /** Control and text size. Default "md". */
  size?: "sm" | "md";
  /** Form field name. */
  name?: string;
  /** Value posted with the form when checked. Default "on". */
  value?: string;
  /** Called with the new state when the user toggles it, and when a form reset changes it (uncontrolled). */
  onChange?: (checked: boolean) => void;
  /** Class for the root element. */
  class?: string;
  /** Tooltip text for the whole control (the `title` attribute of the root element). */
  title?: string;
}

/**
 * A native `<input type="checkbox">` (visually hidden) with a styled control drawn next to it. Keyboard, form
 * posting, label clicks and the indeterminate state come from the browser.
 */
export function Checkbox(props: CheckboxProps) {
  const id = `ds-checkbox-${createUniqueId()}`;
  const [checked, setChecked] = useControllable(() => props.checked, props.defaultChecked ?? false, (v) => props.onChange?.(v));
  let input!: HTMLInputElement;
  // A click clears the native indeterminate flag; the prop stays the source of truth.
  const syncIndeterminate = () => { input.indeterminate = !!props.indeterminate; };
  createEffect(() => !!props.indeterminate, (v) => { input.indeterminate = v; });
  // Form reset: back to defaultChecked (reported through onChange, as a click would be); a controlled input keeps the prop.
  onFormReset(() => input, () => {
    const v = props.checked ?? props.defaultChecked ?? false;
    if (v !== checked()) setChecked(v);
    input.checked = v;
    syncIndeterminate();
  });
  const state = () => ({
    "data-checked": checked() ? "" : undefined,
    "data-indeterminate": props.indeterminate ? "" : undefined,
    "data-invalid": props.invalid ? "" : undefined,
    "data-disabled": props.disabled ? "" : undefined,
  });
  return (
    <div class={["ds-checkbox", `ds-checkbox--${props.size ?? "md"}`, props.class]} title={props.title} {...state()}>
      <input
        ref={input}
        id={id}
        type="checkbox"
        class="ds-checkbox__input"
        checked={checked()}
        disabled={props.disabled}
        required={props.required}
        aria-invalid={props.invalid ? "true" : undefined}
        aria-describedby={props.description ? `${id}-description` : undefined}
        name={props.name}
        value={props.value ?? "on"}
        onChange={(e) => {
          const next = e.currentTarget.checked;
          // Controlled: the DOM keeps the prop's value until the parent updates it.
          if (props.checked !== undefined) e.currentTarget.checked = props.checked;
          syncIndeterminate();
          setChecked(next);
        }}
      />
      <span class="ds-checkbox__control" aria-hidden="true" {...state()} onClick={() => { input.focus({ preventScroll: true }); input.click(); }}>
        <Show when={checked() || props.indeterminate}>
          <Icon name={props.indeterminate ? "minus" : "check"} fallback={props.indeterminate ? minus : check} size="xs" class="ds-checkbox__icon" />
        </Show>
      </span>
      <div>
        <label for={id} class="ds-checkbox__label">{props.label}</label>
        <Show when={props.description}>
          <span id={`${id}-description`} class="ds-checkbox__description">{props.description}</span>
        </Show>
      </div>
    </div>
  );
}
