import "./field-base.css";
import "./Choicebox.css";
import { createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { Icon } from "../icons/Icon";
import { check } from "../icons/glyphs";

export interface ChoiceboxOption {
  /** Submitted with the form and reported by onChange. */
  value: string;
  /** Card title. */
  label: JSX.Element;
  /** Muted text under the title. */
  description?: JSX.Element;
  /** The card can't be picked. */
  disabled?: boolean;
}

export interface ChoiceboxProps {
  /** The cards, in order. */
  options: ChoiceboxOption[];
  /** Group label shown above the cards, also the group's accessible name (Choicebox takes no aria-label). */
  label?: JSX.Element;
  /** Selected values; setting it makes the component controlled. Always an array; single-select holds at most one. */
  value?: string[];
  /** Initial selection when uncontrolled. Default []. */
  defaultValue?: string[];
  /** Allow several choices (checkboxes) instead of one (radios). Default false. */
  multiple?: boolean;
  /** Disables every card. Default false. */
  disabled?: boolean;
  /** Form field name of the inputs; each picked card submits its value under it. Default: a generated name. */
  name?: string;
  /** Extra class on the root; Choicebox forwards no other attributes. */
  class?: string;
  /**
   * Called with the new selection on each pick, also when controlled. In single mode, picking the picked card again
   * does nothing: a pick can be changed but not cleared.
   */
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
