import "./FormGroup.css";
import { Show, createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, hasContent } from "./sanitize";

export interface FormGroupProps extends Omit<JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> {
  /** Group name, rendered as the fieldset's `<legend>`. Blank or empty draws no legend. */
  label?: JSX.Element;
  /** Muted helper text under the controls, linked with aria-describedby on the fieldset. Replaced by `error`. */
  hint?: JSX.Element;
  /** Shown in place of the hint, with role="alert" so it is announced when it appears. Blank draws no message. */
  error?: JSX.Element;
  /** Lay the controls out in a wrapping row instead of a column. Default false; only boolean `true` counts. */
  row?: boolean;
  /** Native `disabled` on the fieldset: every descendant control disables with it. Default false; only boolean `true` counts. */
  disabled?: boolean;
  /** The controls to group — typically `Checkbox` or `Switch` children, each with its own label. Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A group of same-kind controls under one name: a native `<fieldset>` with a `<legend>` for `label`, so the
 * group is announced as a group and its controls share a name, plus a `hint` or `error` linked with
 * `aria-describedby`. MUI's FormGroup (its FormLabel and FormHelperText folded into `label`/`hint`/`error`).
 * A single labelled control is `Field` instead; an array-driven single choice is `Radio`.
 * Degenerate props read as defaults: only boolean `true` counts for `row`/`disabled`, a blank `label` draws
 * no legend, a blank hint/error draws no message, and blank children draw nothing.
 */
export function FormGroup(props: FormGroupProps) {
  const rest = omit(props, "label", "hint", "error", "row", "disabled", "id", "class", "children");
  const generated = createUniqueId();
  // An id with whitespace would break the hint/error id link, so only a non-blank, whitespace-free string counts.
  const id = () => (typeof props.id === "string" && props.id.trim() && !/\s/.test(props.id.trim()) ? props.id.trim() : generated);
  const hasError = () => hasContent(props.error);
  const hasHint = () => !hasError() && hasContent(props.hint);
  const messageId = () => (hasError() ? `${id()}-error` : hasHint() ? `${id()}-hint` : undefined);
  return (
    <Show when={hasContent(props.children)}>
      <fieldset
        {...rest}
        disabled={props.disabled === true}
        aria-describedby={messageId()}
        class={[
          "ds-form-group",
          props.row === true && "ds-form-group--row",
          props.disabled === true && "ds-form-group--disabled",
          hasError() && "ds-form-group--invalid",
          cleanClass(props.class),
        ]}
      >
        <Show when={hasContent(props.label)}>
          <legend class="ds-form-group__legend">{props.label}</legend>
        </Show>
        <div class="ds-form-group__items">{props.children}</div>
        <Show when={hasError() || hasHint()}>
          <p id={messageId()} class={hasError() ? "ds-form-group__error" : "ds-form-group__hint"} role={hasError() ? "alert" : undefined}>
            {hasError() ? props.error : props.hint}
          </p>
        </Show>
      </fieldset>
    </Show>
  );
}
