import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface TextFieldProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField(props: TextFieldProps) {
  const rest = omit(props, "label", "hint", "error", "id", "class");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const descId = () => `${id()}-desc`;
  return (
    <div class="ds-field">
      <label class="ds-field__label" for={id()}>{props.label}</label>
      <input
        {...rest}
        id={id()}
        class={`ds-input ${props.class ?? ""}`}
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={props.error || props.hint ? descId() : undefined}
      />
      <Show when={props.error || props.hint}>
        <span id={descId()} class={props.error ? "ds-field__error" : "ds-field__hint"}>{props.error ?? props.hint}</span>
      </Show>
    </div>
  );
}
