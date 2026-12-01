import "./Field.css";
import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

/** Attributes to spread onto the form control so it is wired to the label, description and error. */
export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: "true";
  required?: boolean;
  disabled?: boolean;
}

export interface FieldProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  label: JSX.Element;
  description?: JSX.Element;
  /** Error message; marks the control invalid. */
  error?: JSX.Element;
  orientation?: "vertical" | "horizontal";
  required?: boolean;
  disabled?: boolean;
  /** Control id; generated when omitted. */
  id?: string;
  /** Render function receiving the props to spread on the control, or plain nodes. */
  children?: JSX.Element | ((control: FieldControlProps) => JSX.Element);
}

export function Field(props: FieldProps) {
  const rest = omit(props, "label", "description", "error", "orientation", "required", "disabled", "id", "class", "children");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const descId = () => `${id()}-description`;
  const errId = () => `${id()}-error`;
  const describedBy = () => [props.description ? descId() : "", props.error ? errId() : ""].filter(Boolean).join(" ") || undefined;
  const control = {
    get id() { return id(); },
    get "aria-describedby"() { return describedBy(); },
    get "aria-invalid"() { return props.error ? ("true" as const) : undefined; },
    get required() { return props.required || undefined; },
    get disabled() { return props.disabled || undefined; },
  } as FieldControlProps;
  const kids = () => {
    const c = props.children;
    return typeof c === "function" ? (c as (p: FieldControlProps) => JSX.Element)(control) : c;
  };
  return (
    <div
      {...rest}
      role="group"
      class={`ds-formfield ds-formfield--${props.orientation ?? "vertical"}${props.error ? " ds-formfield--invalid" : ""}${props.disabled ? " ds-formfield--disabled" : ""} ${props.class ?? ""}`}
    >
      <label class="ds-formfield__label" for={id()}>
        {props.label}
        <Show when={props.required}><span class="ds-formfield__required" aria-hidden="true"> *</span></Show>
      </label>
      <div class="ds-formfield__body">
        <div class="ds-formfield__control">{kids()}</div>
        <Show when={props.description}><p id={descId()} class="ds-formfield__description">{props.description}</p></Show>
        <Show when={props.error}><p id={errId()} class="ds-formfield__error" role="alert">{props.error}</p></Show>
      </div>
    </div>
  );
}
