import "./field-base.css";
import "./input-base.css";
import "./Textarea.css";
import { createEffect, createMemo, createUniqueId, omit, Show } from "solid-js";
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
  const rest = omit(props, "label", "hint", "error", "id", "class", "value", "defaultValue", "resize", "autoResize", "rows", "maxLength", "onChange", "onInput");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? "", (v) => props.onChange?.(v));
  // Degenerate counts never reach the DOM: rows and maxLength only as whole numbers >= 1 / >= 0 (fractions round
  // down), anything else falls back to the default (3 rows) or no limit, and an unknown resize reads as "vertical",
  // the only value its stylesheet draws. autoResize wins over resize, as before.
  const rows = createMemo(() => (typeof props.rows === "number" && Number.isFinite(props.rows) && props.rows >= 1 ? Math.floor(props.rows) : 3));
  const limit = createMemo(() => (typeof props.maxLength === "number" && Number.isFinite(props.maxLength) && props.maxLength >= 0 ? Math.floor(props.maxLength) : undefined));
  const resize = createMemo(() => (props.resize === "none" || props.resize === "both" ? props.resize : "vertical"));
  let input: HTMLTextAreaElement | undefined;
  const fit = (el: HTMLTextAreaElement) => {
    const cs = getComputedStyle(el);
    const padding = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    el.style.height = "auto";
    // scrollHeight is the content plus its padding, but the height set here is the content box: subtract the
    // padding or the field keeps a full padding-height of blank space under the last line.
    el.style.height = `${Math.max(0, el.scrollHeight - padding)}px`;
  };
  // Fit after layout, not in ref (which runs before the element is in the document and reads scrollHeight 0), and
  // again whenever the text changes, so a controlled value set from outside grows the field as typing does.
  // Solid 2's createEffect takes a compute and an effect function; the compute tracks the text so a
  // change from outside refits as typing does.
  createEffect(() => ({ autoResize: props.autoResize, text: value() }), ({ autoResize }) => {
    if (!autoResize || !input) { if (input) input.style.height = ""; return; }
    fit(input);
  });
  return (
    <div class={["ds-field ds-textarea", props.class]}>
      <Show when={props.label}><label class="ds-field__label" for={id()}>{props.label}</label></Show>
      <textarea
        {...rest}
        rows={rows()}
        {...(limit() === undefined ? {} : { maxLength: limit() })}
        id={id()}
        value={value()}
        ref={(el) => (input = el)}
        class={["ds-input ds-textarea__input", `ds-textarea__input--${props.autoResize ? "none" : resize()}`]}
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={props.error || props.hint ? `${id()}-desc` : undefined}
        onInput={(e) => { setValue(e.currentTarget.value); if (typeof props.onInput === "function") props.onInput(e); }}
      />
      <Show when={props.error || props.hint || limit() !== undefined}>
        <div class="ds-textarea__footer">
          <Show when={props.error || props.hint}>
            <span id={`${id()}-desc`} class={props.error ? "ds-field__error" : "ds-field__hint"}>{props.error ?? props.hint}</span>
          </Show>
          <Show when={limit() !== undefined}>
            <span class="ds-field__hint ds-textarea__counter" aria-live="polite">{value().length}/{limit()}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
