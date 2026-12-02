import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./field-base.css";
import "./input-base.css";
import "./TextField.css";

interface TextFieldBaseProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "prefix" | "size" | "aria-label" | "aria-labelledby"> {
  hint?: string;
  error?: string;
  size?: "sm" | "md" | "lg";
  prefix?: JSX.Element;
  suffix?: JSX.Element;
}

/** A visible `label` is required unless the input is named via `aria-label` or `aria-labelledby`. */
export type TextFieldProps = TextFieldBaseProps & (
  | { label: string; "aria-label"?: string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label"?: string; "aria-labelledby": string }
);

export function TextField(props: TextFieldProps) {
  const rest = omit(props, "label", "hint", "error", "id", "class", "size", "prefix", "suffix");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const descId = () => `${id()}-desc`;
  return (
    <div class={["ds-field ds-textfield", `ds-textfield--${props.size ?? "md"}`, props.class]}>
      <Show when={props.label}><label class="ds-field__label" for={id()}>{props.label}</label></Show>
      <div
        class={["ds-textfield__control", props.error && "ds-textfield__control--invalid", props.disabled && "ds-textfield__control--disabled"]}
      >
        <Show when={props.prefix}><span class="ds-textfield__affix">{props.prefix}</span></Show>
        <input
          {...rest}
          id={id()}
          class="ds-input ds-textfield__input"
          aria-invalid={props.error ? "true" : undefined}
          aria-describedby={props.error || props.hint ? descId() : undefined}
        />
        <Show when={props.suffix}><span class="ds-textfield__affix">{props.suffix}</span></Show>
      </div>
      <Show when={props.error || props.hint}>
        <span id={descId()} class={props.error ? "ds-field__error" : "ds-field__hint"}>{props.error ?? props.hint}</span>
      </Show>
    </div>
  );
}
