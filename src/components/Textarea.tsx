import "./field-base.css";
import "./input-base.css";
import "./Textarea.css";
import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

interface TextareaBaseProps extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "aria-label" | "aria-labelledby"> {
  /** Helper text under the field, linked with aria-describedby; error replaces it. */
  hint?: string;
  /** Shown in place of the hint; sets aria-invalid="true". */
  error?: string;
  /** Text (controlled). */
  value?: string;
  /** Initial text when uncontrolled. Default "". */
  defaultValue?: string;
  /** Resize handle; ignored with autoResize. Default "vertical". */
  resize?: "none" | "vertical" | "both";
  /** Fit the height to the text as the user types instead of scrolling; turns the resize handle off. Default false. */
  autoResize?: boolean;
  /** Native character limit; also shows a live "length/maxLength" counter (a polite live region) under the field. */
  maxLength?: number;
  /** Called with the new text on every input event, before onInput; not on blur, not when value changes. */
  onChange?: (value: string) => void;
}

/** A visible `label` is required unless the textarea is named via `aria-label` or `aria-labelledby`. */
export type TextareaProps = TextareaBaseProps & (
  | { label: string; "aria-label"?: string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label"?: string; "aria-labelledby": string }
);

/**
 * A labelled multi-line text field: a wrapper div (which gets `class`) around the label, the `<textarea>` and, if
 * any, a footer with the hint or error and the counter. Other attributes (rows, default 3; placeholder, disabled,
 * name, onInput...) go to the textarea, except aria-invalid and aria-describedby, which come from error and hint.
 */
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
