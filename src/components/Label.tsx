import "./input-base.css";
import "./Label.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface LabelProps extends JSX.LabelHTMLAttributes<HTMLLabelElement> {
  /** Id of the control this label describes (native `for`). */
  for?: string;
  /** Shows a visual required indicator (asterisk, hidden from assistive tech). */
  required?: boolean;
  /** Dims the label and sets cursor not-allowed. A sibling disabled control right after the label does the same. */
  disabled?: boolean;
}

export function Label(props: LabelProps) {
  const rest = omit(props, "required", "disabled", "class", "children");
  return (
    <label
      {...rest}
      data-disabled={props.disabled ? "" : undefined}
      class={["ds-label", props.class]}
    >
      {props.children}
      {props.required && <span class="ds-label__required" aria-hidden="true">*</span>}
    </label>
  );
}
