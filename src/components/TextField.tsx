import { createUniqueId, Show, splitProps, type JSX } from "solid-js";

export interface TextFieldProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField(props: TextFieldProps) {
  const [local, rest] = splitProps(props, ["label", "hint", "error", "id", "class"]);
  const id = local.id ?? createUniqueId();
  const descId = `${id}-desc`;
  return (
    <div class="ds-field">
      <label class="ds-field__label" for={id}>{local.label}</label>
      <input
        {...rest}
        id={id}
        class={`ds-input ${local.class ?? ""}`}
        aria-invalid={local.error ? "true" : undefined}
        aria-describedby={local.error || local.hint ? descId : undefined}
      />
      <Show when={local.error || local.hint}>
        <span id={descId} class={local.error ? "ds-field__error" : "ds-field__hint"}>{local.error ?? local.hint}</span>
      </Show>
    </div>
  );
}
