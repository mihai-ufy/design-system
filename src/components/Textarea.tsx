import "./field-base.css";
import "./input-base.css";
import "./Textarea.css";
import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

interface TextareaBaseProps extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "aria-label" | "aria-labelledby"> {
  hint?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  resize?: "none" | "vertical" | "both";
  /** Grow with content instead of scrolling. */
  autoResize?: boolean;
  /** Shows a live character counter. */
  maxLength?: number;
  onChange?: (value: string) => void;
}

/** A visible `label` is required unless the textarea is named via `aria-label` or `aria-labelledby`. */
export type TextareaProps = TextareaBaseProps & (
  | { label: string; "aria-label"?: string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label"?: string; "aria-labelledby": string }
);

export function Textarea(props: TextareaProps) {
  const rest = omit(props, "label", "hint", "error", "id", "class", "value", "defaultValue", "resize", "autoResize", "onChange", "onInput");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? "", (v) => props.onChange?.(v));
  const fit = (el: HTMLTextAreaElement) => {
    if (!props.autoResize) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  return (
    <div class={["ds-field ds-textarea", props.class]}>
      <Show when={props.label}><label class="ds-field__label" for={id()}>{props.label}</label></Show>
      <textarea
        rows={3}
        {...rest}
        id={id()}
        value={value()}
        ref={fit}
        class={["ds-input ds-textarea__input", `ds-textarea__input--${props.autoResize ? "none" : props.resize ?? "vertical"}`]}
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={props.error || props.hint ? `${id()}-desc` : undefined}
        onInput={(e) => { setValue(e.currentTarget.value); fit(e.currentTarget); if (typeof props.onInput === "function") props.onInput(e); }}
      />
      <Show when={props.error || props.hint || props.maxLength}>
        <div class="ds-textarea__footer">
          <span id={`${id()}-desc`} class={props.error ? "ds-field__error" : "ds-field__hint"}>{props.error ?? props.hint}</span>
          <Show when={props.maxLength}>
            <span class="ds-field__hint" aria-live="polite">{value().length}/{props.maxLength}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
