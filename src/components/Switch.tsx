import { createUniqueId } from "solid-js";
import "./Switch.css";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { onFormReset } from "./formReset";

export interface SwitchProps {
  /** Visible text in a `<label for>` (also the input's aria-labelledby): the accessible name; clicking it toggles the switch. */
  label: JSX.Element;
  /** On state (controlled): a press only calls onChange, and the input keeps this value until you change it. Only boolean `true`/`false` count; any other value reads as uncontrolled. */
  checked?: boolean;
  /** On state when uncontrolled, and the state a form reset returns to. Default false; only the boolean `true` counts. */
  defaultChecked?: boolean;
  /** Disables the input (it leaves the Tab order) and dims the whole control. Default false; only the boolean `true` counts. */
  disabled?: boolean;
  /** Track, thumb and label text size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Form field name; the form posts `name=on` while the switch is on and nothing while it is off. A blank name draws no `name` attribute. */
  name?: string;
  /** Called with the new state when the user toggles it, and when a form reset changes it (uncontrolled). Only a function counts. */
  onChange?: (checked: boolean) => void;
  /** Class for the root element. A non-string class draws none. */
  class?: string;
  /** Tooltip text for the whole control (the `title` attribute of the root element). A blank title draws no attribute. */
  title?: string;
}

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/**
 * A native `<input type="checkbox" role="switch">` (visually hidden) with a styled track and thumb drawn next to it.
 * Keyboard (Space), form posting and the checked state assistive tech reads come from the browser; a click on the
 * track focuses and clicks the input.
 */
export function Switch(props: SwitchProps) {
  const id = `ds-switch-${createUniqueId()}`;
  // Only booleans count: a truthy string like "false" must not check or disable the switch, and only a
  // function counts as onChange (a string would throw when a press called it).
  const checkedProp = () => (typeof props.checked === "boolean" ? props.checked : undefined);
  const disabled = () => props.disabled === true;
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const name = () => (typeof props.name === "string" && props.name.trim() ? props.name : undefined);
  const title = () => (typeof props.title === "string" && props.title.trim() ? props.title : undefined);
  const [checked, setChecked] = useControllable(checkedProp, props.defaultChecked === true, (v) => {
    if (typeof props.onChange === "function") props.onChange(v);
  });
  let input!: HTMLInputElement;
  // Form reset: back to defaultChecked (reported through onChange, as a click would be); a controlled input keeps the prop.
  onFormReset(() => input, () => {
    const v = checkedProp() ?? (props.defaultChecked === true);
    if (v !== checked()) setChecked(v);
    input.checked = v;
  });
  const state = () => ({
    "data-checked": checked() ? "" : undefined,
    "data-disabled": disabled() ? "" : undefined,
  });
  return (
    <div class={["ds-switch", `ds-switch--${size()}`, cleanClass(props.class)]} title={title()} {...state()}>
      <input
        ref={input}
        id={id}
        type="checkbox"
        role="switch"
        class="ds-switch__input"
        checked={checked()}
        disabled={disabled()}
        name={name()}
        aria-labelledby={hasContent(props.label) ? `${id}-label` : undefined}
        onChange={(e) => {
          const next = e.currentTarget.checked;
          // Controlled: the DOM keeps the prop's value until the parent updates it.
          const controlled = checkedProp();
          if (controlled !== undefined) e.currentTarget.checked = controlled;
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
