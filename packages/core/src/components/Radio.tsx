import "./field-base.css";
import "./Radio.css";
import { createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface RadioOption {
  /** Posted with the form and passed to onChange. */
  value: string;
  label: JSX.Element;
  /** Smaller muted text under the label. */
  description?: JSX.Element;
  /** Disables this option only; arrow keys skip it. */
  disabled?: boolean;
}

export interface RadioProps {
  options: RadioOption[];
  /** Group label, the radiogroup's accessible name (aria-labelledby). There is no aria-label prop, so give every group one. */
  label?: JSX.Element;
  /** Helper text under the options, linked with aria-describedby; error replaces it. */
  hint?: JSX.Element;
  /** Shown in place of the hint; sets aria-invalid on the group and a danger border on the unchecked circles. */
  error?: JSX.Element;
  /** Selected option's value (controlled). */
  value?: string;
  /** Selected option's value when uncontrolled. Default "" (none). */
  defaultValue?: string;
  /** "horizontal" puts the options in a wrapping row. Default "vertical". */
  orientation?: "vertical" | "horizontal";
  /** Text and circle size. Default "md". */
  size?: "sm" | "md";
  /** Disables every option. Default false; only boolean `true` counts. */
  disabled?: boolean;
  /** Sets aria-required on the group and required on every input. Default false; only boolean `true` counts. */
  required?: boolean;
  /** Form name shared by the inputs, also the prefix of the label and hint/error ids: keep it unique on the page. Default generated. */
  name?: string;
  /** Extra class on the root radiogroup. */
  class?: string;
  /** Called with the option's value when the user picks a different option; not when value changes. */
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
      aria-required={props.required === true ? "true" : undefined}
      class={["ds-radio", `ds-radio--${props.size === "sm" ? "sm" : "md"}`, `ds-radio--${props.orientation === "horizontal" ? "horizontal" : "vertical"}`, props.class]}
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
              disabled={props.disabled === true || o.disabled === true}
              required={props.required === true}
              onChange={() => setValue(o.value)}
            />
            <span class="ds-radio__control" aria-hidden="true" />
            <span class="ds-radio__text">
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
