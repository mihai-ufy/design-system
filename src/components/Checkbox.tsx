import { Checkbox as KCheckbox } from "@kobalte/core/checkbox";
import type { JSX } from "@solidjs/web";
import "./Checkbox.css";

export interface CheckboxProps {
  label: JSX.Element;
  description?: JSX.Element;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  size?: "sm" | "md";
  name?: string;
  value?: string;
  onChange?: (checked: boolean) => void;
}

/** Styled wrapper around Kobalte's Checkbox, with indeterminate support. */
export function Checkbox(props: CheckboxProps) {
  return (
    <KCheckbox
      class={`ds-checkbox ds-checkbox--${props.size ?? "md"}`}
      checked={props.checked}
      defaultChecked={props.defaultChecked}
      indeterminate={props.indeterminate}
      disabled={props.disabled}
      required={props.required}
      validationState={props.invalid ? "invalid" : "valid"}
      name={props.name}
      value={props.value}
      onChange={props.onChange}
    >
      <KCheckbox.Input class="ds-checkbox__input" />
      <KCheckbox.Control class="ds-checkbox__control">
        <KCheckbox.Indicator>
          <svg class="ds-checkbox__icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            {props.indeterminate ? <path d="M2.5 6h7" /> : <path d="M2.5 6.5l2.5 2.5 4.5-5.5" />}
          </svg>
        </KCheckbox.Indicator>
      </KCheckbox.Control>
      <div>
        <KCheckbox.Label class="ds-checkbox__label">{props.label}</KCheckbox.Label>
        {props.description && <KCheckbox.Description class="ds-checkbox__description">{props.description}</KCheckbox.Description>}
      </div>
    </KCheckbox>
  );
}
