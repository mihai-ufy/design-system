import "./field-base.css";
import "./Choicebox.css";
import { createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { Icon } from "../icons/Icon";
import { check } from "../icons/glyphs";

export interface ChoiceboxOption {
  value: string;
  label: JSX.Element;
  description?: JSX.Element;
  disabled?: boolean;
}

export interface ChoiceboxProps {
  options: ChoiceboxOption[];
  /** Group label, also the accessible name. */
  label?: JSX.Element;
  /** Selected values. Always an array; single-select holds at most one. */
  value?: string[];
  defaultValue?: string[];
  /** Allow several choices (checkboxes) instead of one (radios). */
  multiple?: boolean;
  disabled?: boolean;
  name?: string;
  class?: string;
  onChange?: (value: string[]) => void;
}

/** Large selectable cards on native radio or checkbox inputs. */
export function Choicebox(props: ChoiceboxProps) {
  const uid = createUniqueId();
  const name = () => props.name ?? `ds-choicebox-${uid}`;
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? [], (v) => props.onChange?.(v));
  const toggle = (v: string) =>
    setValue(!props.multiple ? [v] : value().includes(v) ? value().filter((x) => x !== v) : [...value(), v]);
  return (
    <div
      role={props.multiple ? "group" : "radiogroup"}
      aria-labelledby={props.label ? `${name()}-label` : undefined}
      class={["ds-choicebox", props.class]}
    >
      <Show when={props.label}><span id={`${name()}-label`} class="ds-field__label">{props.label}</span></Show>
      <div class="ds-choicebox__items">
        <For each={props.options}>{(o) => (
          <label class="ds-choicebox__item">
            <input
              type={props.multiple ? "checkbox" : "radio"}
              class="ds-choicebox__input"
              name={name()}
              value={o.value}
              checked={value().includes(o.value)}
              disabled={props.disabled || o.disabled}
              onChange={() => toggle(o.value)}
            />
            <span class="ds-choicebox__body">
              <span class="ds-choicebox__title">{o.label}</span>
              <Show when={o.description}><span class="ds-choicebox__description">{o.description}</span></Show>
            </span>
            <span class={["ds-choicebox__mark", props.multiple && "ds-choicebox__mark--square"]} aria-hidden="true">
              <Show when={props.multiple}><Icon name="check" fallback={check} size={12} class="ds-choicebox__check" /></Show>
            </span>
          </label>
        )}</For>
      </div>
    </div>
  );
}
