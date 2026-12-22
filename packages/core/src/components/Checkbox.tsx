import { createEffect, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Checkbox.css";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { check, minus } from "@neaguio/design-system-icons/glyphs";
import { useControllable } from "./useControllable";
import { onFormReset } from "./formReset";

export interface CheckboxProps {
  /** Visible text in a `<label for>`: the input's accessible name; clicking it toggles the checkbox. */
  label: JSX.Element;
  /** Smaller muted text under the label, linked to the input with aria-describedby. */
  description?: JSX.Element;
  /** Checked state (controlled): a press only calls onChange, and the input keeps this value until you change it. Only boolean `true`/`false` count; any other value reads as uncontrolled. */
  checked?: boolean;
  /** Checked state when uncontrolled, and the state a form reset returns to. Default false; only the boolean `true` counts. */
  defaultChecked?: boolean;
  /** Mixed state (the native `indeterminate` flag): shows a dash instead of the check. A click keeps it set while this is true. Default false; only the boolean `true` counts. */
  indeterminate?: boolean;
  /** Disables the input and dims the whole control. Default false; only the boolean `true` counts. */
  disabled?: boolean;
  /** Native `required` on the input. Default false; only the boolean `true` counts. */
  required?: boolean;
  /** Error style; sets aria-invalid on the input. Default false; only the boolean `true` counts. */
  invalid?: boolean;
  /** Control and text size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md";
  /** Form field name. A blank name draws no `name` attribute. */
  name?: string;
  /** Value posted with the form when checked. Default "on"; a blank value reads as "on". */
  value?: string;
  /** Called with the new state when the user toggles it, and when a form reset changes it (uncontrolled). */
  onChange?: (checked: boolean) => void;
  /** Class for the root element. */
  class?: string;
  /** Tooltip text for the whole control (the `title` attribute of the root element). A blank title draws no attribute. */
  title?: string;
}

/**
 * A native `<input type="checkbox">` (visually hidden) with a styled control drawn next to it. Keyboard, form
 * posting, label clicks and the indeterminate state come from the browser.
 */
export function Checkbox(props: CheckboxProps) {
  const id = `ds-checkbox-${createUniqueId()}`;
  // Only the boolean true/false count: a truthy string like "false" must not check, disable or invalidate the box.
  const checkedProp = () => (typeof props.checked === "boolean" ? props.checked : undefined);
  const indeterminate = () => props.indeterminate === true;
  const disabled = () => props.disabled === true;
  const invalid = () => props.invalid === true;
  const size = () => (props.size === "sm" ? "sm" : "md");
  const hasDescription = () => !!props.description && !(typeof props.description === "string" && props.description.trim() === "");
  const name = () => (typeof props.name === "string" && props.name.trim() ? props.name : undefined);
  const value = () => (typeof props.value === "string" ? (props.value === "" ? "on" : props.value) : props.value == null ? "on" : String(props.value));
  const title = () => (typeof props.title === "string" && props.title.trim() ? props.title : undefined);
  const [checked, setChecked] = useControllable(checkedProp, props.defaultChecked === true, (v) => props.onChange?.(v));
  let input!: HTMLInputElement;
  // A click clears the native indeterminate flag; the prop stays the source of truth.
  const syncIndeterminate = () => { input.indeterminate = indeterminate(); };
  createEffect(indeterminate, (v) => { input.indeterminate = v; });
  // Form reset: back to defaultChecked (reported through onChange, as a click would be); a controlled input keeps the prop.
  onFormReset(() => input, () => {
    const v = checkedProp() ?? (props.defaultChecked === true);
    if (v !== checked()) setChecked(v);
    input.checked = v;
    syncIndeterminate();
  });
  const state = () => ({
    "data-checked": checked() ? "" : undefined,
    "data-indeterminate": indeterminate() ? "" : undefined,
    "data-invalid": invalid() ? "" : undefined,
    "data-disabled": disabled() ? "" : undefined,
  });
  return (
    <div class={["ds-checkbox", `ds-checkbox--${size()}`, props.class]} title={title()} {...state()}>
      <input
        ref={input}
        id={id}
        type="checkbox"
        class="ds-checkbox__input"
        checked={checked()}
        disabled={disabled()}
        required={props.required === true}
        aria-invalid={invalid() ? "true" : undefined}
        aria-describedby={hasDescription() ? `${id}-description` : undefined}
        name={name()}
        value={value()}
        onChange={(e) => {
          const next = e.currentTarget.checked;
          // Controlled: the DOM keeps the prop's value until the parent updates it.
          const controlled = checkedProp();
          if (controlled !== undefined) e.currentTarget.checked = controlled;
          syncIndeterminate();
          setChecked(next);
        }}
      />
      <span class="ds-checkbox__control" aria-hidden="true" {...state()} onClick={() => { input.focus({ preventScroll: true }); input.click(); }}>
        <Show when={checked() || indeterminate()}>
          <Icon name={indeterminate() ? "minus" : "check"} fallback={indeterminate() ? minus : check} size="xs" class="ds-checkbox__icon" />
        </Show>
      </span>
      <div>
        <label for={id} class="ds-checkbox__label">{props.label}</label>
        <Show when={hasDescription()}>
          <span id={`${id}-description`} class="ds-checkbox__description">{props.description}</span>
        </Show>
      </div>
    </div>
  );
}
