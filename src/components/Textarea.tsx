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

/** A non-blank string, or undefined: a blank or non-string value would draw an empty label, a blank
 *  description, or an unnamed field instead of nothing. As in TextField. */
const named = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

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
  // `disabled` and `required` are re-applied below, boolean-only: a string "false" would still set them
  // (boolean attributes count by presence). The aria names are re-applied cleaned, as in TextField.
  const rest = omit(props, "label", "hint", "error", "id", "class", "value", "defaultValue", "resize", "autoResize", "rows", "maxLength", "onChange", "onInput", "disabled", "required", "aria-label", "aria-labelledby");
  const generated = createUniqueId();
  // An id with whitespace breaks the `for` link and turns `aria-describedby` into a token list, so only a
  // non-blank, whitespace-free string counts; anything else draws the generated id. As in TextField, trimmed.
  const id = () => (typeof props.id === "string" && props.id.trim() && !/\s/.test(props.id.trim()) ? props.id.trim() : generated);
  const label = () => named(props.label);
  const hint = () => named(props.hint);
  const error = () => named(props.error);
  const message = () => error() ?? hint();
  const descId = () => `${id()}-desc`;
  // Only strings are text: a non-string value reads as uncontrolled (its own last text) and a non-string
  // default as empty, so the counter never reads a length off a non-string.
  const [value, setValue] = useControllable(
    () => (typeof props.value === "string" ? props.value : undefined),
    typeof props.defaultValue === "string" ? props.defaultValue : "",
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  // Degenerate counts never reach the DOM: rows and maxLength only as whole numbers >= 1 / >= 0 (fractions round
  // down), anything else falls back to the default (3 rows) or no limit, and an unknown resize reads as "vertical",
  // the only value its stylesheet draws. autoResize wins over resize, as before.
  const rows = createMemo(() => (typeof props.rows === "number" && Number.isFinite(props.rows) && props.rows >= 1 ? Math.floor(props.rows) : 3));
  const limit = createMemo(() => (typeof props.maxLength === "number" && Number.isFinite(props.maxLength) && props.maxLength >= 0 ? Math.floor(props.maxLength) : undefined));
  const resize = createMemo(() => (props.resize === "none" || props.resize === "both" ? props.resize : "vertical"));
  const isAutoResize = () => props.autoResize === true;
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
  createEffect(() => ({ autoResize: isAutoResize(), text: value() }), ({ autoResize }) => {
    if (!autoResize || !input) { if (input) input.style.height = ""; return; }
    fit(input);
  });
  return (
    <div class={["ds-field ds-textarea", typeof props.class === "string" && props.class.trim() ? props.class : undefined]}>
      <Show when={label()}><label class="ds-field__label" for={id()}>{label()}</label></Show>
      <textarea
        {...rest}
        rows={rows()}
        {...(limit() === undefined ? {} : { maxLength: limit() })}
        id={id()}
        value={value()}
        ref={(el) => (input = el)}
        class={["ds-input ds-textarea__input", `ds-textarea__input--${isAutoResize() ? "none" : resize()}`]}
        disabled={props.disabled === true}
        required={props.required === true}
        aria-label={named(props["aria-label"])}
        aria-labelledby={named(props["aria-labelledby"])}
        aria-invalid={error() ? "true" : undefined}
        aria-describedby={message() ? descId() : undefined}
        onInput={(e) => { setValue(e.currentTarget.value); if (typeof props.onInput === "function") props.onInput(e); }}
      />
      <Show when={message() || limit() !== undefined}>
        <div class="ds-textarea__footer">
          <Show when={message()}>
            <span id={descId()} class={error() ? "ds-field__error" : "ds-field__hint"}>{message()}</span>
          </Show>
          <Show when={limit() !== undefined}>
            <span class="ds-field__hint ds-textarea__counter" aria-live="polite">{value().length}/{limit()}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
