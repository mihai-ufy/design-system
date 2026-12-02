import "./field-base.css";
import "./Radio.css";
import { createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface RadioOption {
  value: string;
  label: JSX.Element;
  description?: JSX.Element;
  disabled?: boolean;
}

export interface RadioProps {
  options: RadioOption[];
  /** Group label, also the accessible name. */
  label?: JSX.Element;
  hint?: JSX.Element;
  error?: JSX.Element;
  value?: string;
  defaultValue?: string;
  orientation?: "vertical" | "horizontal";
  size?: "sm" | "md";
  disabled?: boolean;
  required?: boolean;
  name?: string;
  class?: string;
  onChange?: (value: string) => void;
}

/** A radiogroup built on native radio inputs: arrow keys, form posting and focus come from the browser. */
export function Radio(props: RadioProps) {
  const uid = createUniqueId();
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? "", (v) => props.onChange?.(v));
  const name = () => props.name ?? `ds-radio-${uid}`;
  return (
    <div
      role="radiogroup"
      aria-labelledby={props.label ? `${name()}-label` : undefined}
      aria-describedby={props.error || props.hint ? `${name()}-desc` : undefined}
      aria-invalid={props.error ? "true" : undefined}
      aria-required={props.required ? "true" : undefined}
      class={["ds-radio", `ds-radio--${props.size ?? "md"}`, `ds-radio--${props.orientation ?? "vertical"}`, props.class]}
    >
      <Show when={props.label}><span id={`${name()}-label`} class="ds-field__label">{props.label}</span></Show>
      <div class="ds-radio__items">
        <For each={props.options}>{(o) => (
          <label class={["ds-radio__item", props.error && "ds-radio__item--invalid"]}>
            <input
              type="radio"
              class="ds-radio__input"
              name={name()}
              value={o.value}
              checked={value() === o.value}
              disabled={props.disabled || o.disabled}
              required={props.required}
              onChange={() => setValue(o.value)}
            />
            <span class="ds-radio__control" aria-hidden="true" />
            <span>
              <span class="ds-radio__label">{o.label}</span>
              <Show when={o.description}><span class="ds-radio__description">{o.description}</span></Show>
            </span>
          </label>
        )}</For>
      </div>
      <Show when={props.error || props.hint}>
        <span id={`${name()}-desc`} class={props.error ? "ds-field__error" : "ds-field__hint"}>{props.error ?? props.hint}</span>
      </Show>
    </div>
  );
}
