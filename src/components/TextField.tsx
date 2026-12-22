import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./field-base.css";
import "./input-base.css";
import "./TextField.css";

/** A non-blank string, or undefined: a blank or non-string value would draw an empty label, a blank
 *  description, or an unnamed input instead of nothing. As in Menubar and ToggleGroup. */
const named = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/** A known size, or "md": an unknown size has no stylesheet rule, so it would draw unstyled. As in Button. */
const sizeOf = (v: unknown): "sm" | "md" | "lg" => (v === "sm" || v === "lg" ? v : "md");

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Collapse. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

interface TextFieldBaseProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "prefix" | "size" | "aria-label" | "aria-labelledby"> {
  /** Helper text shown below the field, linked with aria-describedby. A blank or non-string value draws nothing. */
  hint?: string;
  /** Error message; marks the field invalid and replaces the hint. A blank or non-string value draws nothing and does not replace the hint. */
  error?: string;
  /** Control height and font size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Content before the input, such as an icon or https://. Blank content draws no affix. */
  prefix?: JSX.Element;
  /** Content after the input, such as a unit or .com. Blank content draws no affix. */
  suffix?: JSX.Element;
}

/** A visible `label` is required unless the input is named via `aria-label` or `aria-labelledby`. */
export type TextFieldProps = TextFieldBaseProps & (
  | { label: string; "aria-label"?: string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label"?: string; "aria-labelledby": string }
);

export function TextField(props: TextFieldProps) {
  // `disabled` and the aria names are re-applied below, cleaned: a string "false" would still disable the input
  // (attribute presence) and a blank name would leave it unnamed, so only boolean true and non-blank strings count.
  const rest = omit(props, "label", "hint", "error", "id", "class", "size", "prefix", "suffix", "disabled", "aria-label", "aria-labelledby");
  const generated = createUniqueId();
  const id = () => (typeof props.id === "string" && props.id.trim() ? props.id.trim() : generated);
  const descId = () => `${id()}-desc`;
  const label = () => named(props.label);
  const hint = () => named(props.hint);
  const error = () => named(props.error);
  const message = () => error() ?? hint();
  const isDisabled = () => props.disabled === true;
  return (
    <div class={["ds-field ds-textfield", `ds-textfield--${sizeOf(props.size)}`, typeof props.class === "string" && props.class.trim() ? props.class : undefined]}>
      <Show when={label()}><label class="ds-field__label" for={id()}>{label()}</label></Show>
      <div
        class={["ds-textfield__control", error() && "ds-textfield__control--invalid", isDisabled() && "ds-textfield__control--disabled"]}
      >
        <Show when={hasContent(props.prefix)}><span class="ds-textfield__affix">{props.prefix}</span></Show>
        <input
          {...rest}
          disabled={isDisabled()}
          id={id()}
          class="ds-input ds-textfield__input"
          aria-label={named(props["aria-label"])}
          aria-labelledby={named(props["aria-labelledby"])}
          aria-invalid={error() ? "true" : undefined}
          aria-describedby={message() ? descId() : undefined}
        />
        <Show when={hasContent(props.suffix)}><span class="ds-textfield__affix">{props.suffix}</span></Show>
      </div>
      <Show when={message()}>
        <span id={descId()} class={error() ? "ds-field__error" : "ds-field__hint"}>{message()}</span>
      </Show>
    </div>
  );
}
