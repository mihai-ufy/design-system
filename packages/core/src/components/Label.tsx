import "./input-base.css";
import "./Label.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface LabelProps extends JSX.LabelHTMLAttributes<HTMLLabelElement> {
  /** Id of the control this label describes (native `for`). A blank or non-string value draws no `for`. */
  for?: string;
  /** Shows a visual required indicator (asterisk, hidden from assistive tech). Only boolean `true` counts. */
  required?: boolean;
  /** Dims the label and sets cursor not-allowed. A sibling disabled control right after the label does the same. Only boolean `true` counts. */
  disabled?: boolean;
}

export function Label(props: LabelProps) {
  const rest = omit(props, "for", "required", "disabled", "class", "children");
  const forId = () => (typeof props.for === "string" && props.for.trim() !== "" ? props.for : undefined);
  const extraClass = () => (typeof props.class === "string" && props.class.trim() !== "" ? props.class : undefined);
  return (
    <label
      {...rest}
      for={forId()}
      data-disabled={props.disabled === true ? "" : undefined}
      class={["ds-label", extraClass()]}
    >
      {props.children}
      {props.required === true && <span class="ds-label__required" aria-hidden="true">*</span>}
    </label>
  );
}
