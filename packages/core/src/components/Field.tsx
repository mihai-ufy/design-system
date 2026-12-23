import "./input-base.css";
import "./Field.css";
import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Label } from "./Label";

/** Attributes to spread onto the form control so it is wired to the label, description and error. */
export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: "true";
  required?: boolean;
  disabled?: boolean;
}

export interface FieldProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Visible text in a `<label for>` pointing at the control's id. */
  label: JSX.Element;
  /** Muted text under the control; its id goes in the control's aria-describedby. */
  description?: JSX.Element;
  /**
   * Error message under the control, with role="alert" so it is announced when it appears. Sets aria-invalid on the
   * control and adds its id to aria-describedby, after the description's.
   */
  error?: JSX.Element;
  /** Label above the control, or in a column beside it (`--ds-formfield-label-width`, 10rem when unset). Default "vertical". */
  orientation?: "vertical" | "horizontal";
  /** Shows an asterisk (hidden from assistive tech) after the label and passes required to the control. Default false; only boolean `true` counts. */
  required?: boolean;
  /** Passes disabled to the control and dims the label. Default false. Only boolean `true` counts. */
  disabled?: boolean;
  /** Control id (the label's `for`); the description and error ids are built from it. Generated when omitted. */
  id?: string;
  /**
   * Render function receiving the props to spread on the control, or plain nodes. Plain nodes are not wired: give your
   * control the Field's `id` so the label points at it.
   */
  children?: JSX.Element | ((control: FieldControlProps) => JSX.Element);
}

/** Lays out a label, a control, a description and an error in a `<div role="group">`; class and any other attribute but role go on that div. */
export function Field(props: FieldProps) {
  const rest = omit(props, "label", "description", "error", "orientation", "required", "disabled", "id", "class", "children");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const descId = () => `${id()}-description`;
  const errId = () => `${id()}-error`;
  const describedBy = () => [props.description ? descId() : "", props.error ? errId() : ""].filter(Boolean).join(" ") || undefined;
  const control: FieldControlProps = {
    get id() { return id(); },
    get "aria-describedby"() { return describedBy(); },
    get "aria-invalid"() { return props.error ? "true" : undefined; },
    get required() { return props.required === true ? true : undefined; },
    get disabled() { return props.disabled === true ? true : undefined; },
  };
  const kids = () => {
    const c = props.children;
    return typeof c === "function" ? (c as (p: FieldControlProps) => JSX.Element)(control) : c;
  };
  return (
    <div
      {...rest}
      role="group"
      class={["ds-formfield", `ds-formfield--${props.orientation === "horizontal" ? "horizontal" : "vertical"}`, props.error && "ds-formfield--invalid", props.disabled === true && "ds-formfield--disabled", props.class]}
    >
      <Label class="ds-formfield__label" for={id()} required={props.required} disabled={props.disabled === true}>{props.label}</Label>
      <div class="ds-formfield__body">
        <div class="ds-formfield__control">{kids()}</div>
        <Show when={props.description}><p id={descId()} class="ds-formfield__description">{props.description}</p></Show>
        <Show when={props.error}><p id={errId()} class="ds-formfield__error" role="alert">{props.error}</p></Show>
      </div>
    </div>
  );
}
