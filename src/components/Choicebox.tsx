import "./field-base.css";
import "./Choicebox.css";
import { createMemo, createUniqueId, For, Show } from "solid-js";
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
  /** The cards, in order. Entries without a usable value or a non-blank label, and duplicate values (first wins), draw nothing; a non-array reads as no options. */
  options: ChoiceboxOption[];
  /** Group label shown above the cards, also the group's accessible name (Choicebox takes no aria-label). A blank one draws nothing. */
  label?: JSX.Element;
  /** Selected values; setting it makes the component controlled. Always an array; single-select holds at most one. Non-arrays, non-string entries, duplicates and values with no card read as no selection (or drop out). */
  value?: string[];
  /** Initial selection when uncontrolled. Default []. Cleaned the same way as `value`. */
  defaultValue?: string[];
  /** Allow several choices (checkboxes) instead of one (radios). Default false. Only boolean `true` counts. */
  multiple?: boolean;
  /** Disables every card. Default false. Only boolean `true` counts. */
  disabled?: boolean;
  /** Form field name of the inputs; each picked card submits its value under it. Default: a generated name. A blank or non-string one reads as the generated name. */
  name?: string;
  /** Extra class on the root; Choicebox forwards no other attributes. Only a non-blank string counts. */
  class?: string;
  /**
   * Called with the new selection on each pick, also when controlled. Only a function counts. In single mode, picking
   * the picked card again does nothing: a pick can be changed but not cleared.
   */
  onChange?: (value: string[]) => void;
}

interface CleanOption {
  value: string;
  label: JSX.Element;
  description?: JSX.Element;
  disabled?: boolean;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Select. */
function hasContent(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string" || typeof value === "number") return String(value).trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  return true;
}

/** A usable option value: a non-blank string, trimmed, or a finite number coerced to a string. As in Select. */
function cleanOptionValue(raw: unknown): string | undefined {
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  return typeof raw === "number" && Number.isFinite(raw) ? String(raw) : undefined;
}

/**
 * Usable options only: a non-array reads as no options (a string must not iterate by character), entries without a
 * usable value or a non-blank label drop out, only boolean `true` disables, a blank description draws nothing, and
 * duplicate values keep their first.
 */
function cleanOptions(raw: unknown): CleanOption[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: CleanOption[] = [];
  for (const o of raw) {
    if (!o || typeof o !== "object") continue;
    const r = o as Record<string, unknown>;
    const value = cleanOptionValue(r.value);
    if (value === undefined || seen.has(value) || !hasContent(r.label)) continue;
    seen.add(value);
    out.push({ value, label: r.label as JSX.Element, description: hasContent(r.description) ? (r.description as JSX.Element) : undefined, disabled: r.disabled === true ? true : undefined });
  }
  return out;
}

/** Usable values only: a non-array reads as no selection (a bare string must not split into one-letter values), entries that are not non-empty strings (finite numbers coerce) drop out, and duplicates keep their first. As in MultiSelect. */
function cleanValues(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: string[] = [];
  for (const v of raw) {
    const value = cleanOptionValue(v);
    if (value !== undefined && !seen.has(value)) { seen.add(value); out.push(value); }
  }
  return out;
}

/** Large selectable cards on native radio or checkbox inputs. */
export function Choicebox(props: ChoiceboxProps) {
  const uid = createUniqueId();
  const name = () => (typeof props.name === "string" && props.name.trim() ? props.name.trim() : `ds-choicebox-${uid}`);
  const multiple = () => props.multiple === true;
  const options = createMemo(() => cleanOptions(props.options));
  const [rawValue, setValue] = useControllable(
    () => (props.value === undefined ? undefined : cleanValues(props.value)),
    cleanValues(props.defaultValue),
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  // Only values with a card count, and single-select holds at most one: two checked radios sharing a name would
  // uncheck each other in the DOM while the stored value still held both.
  const value = createMemo(() => {
    const known = new Set(options().map((o) => o.value));
    const usable = rawValue().filter((v) => known.has(v));
    return multiple() ? usable : usable.slice(0, 1);
  });
  const toggle = (v: string) => {
    const current = value();
    setValue(!multiple() ? [v] : current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  };
  return (
    <Show when={options().length}>
      <div
        role={multiple() ? "group" : "radiogroup"}
        aria-labelledby={hasContent(props.label) ? `${name()}-label` : undefined}
        class={["ds-choicebox", typeof props.class === "string" && props.class.trim() ? props.class.trim() : undefined]}
      >
        <Show when={hasContent(props.label)}><span id={`${name()}-label`} class="ds-field__label">{props.label}</span></Show>
        <div class="ds-choicebox__items">
          <For each={options()}>{(o) => (
            <label class="ds-choicebox__item">
              <input
                type={multiple() ? "checkbox" : "radio"}
                class="ds-choicebox__input"
                name={name()}
                value={o.value}
                checked={value().includes(o.value)}
                disabled={props.disabled === true || o.disabled === true}
                onChange={() => toggle(o.value)}
              />
              <span class="ds-choicebox__body">
                <span class="ds-choicebox__title">{o.label}</span>
                <Show when={o.description}><span class="ds-choicebox__description">{o.description}</span></Show>
              </span>
              <span class={["ds-choicebox__mark", multiple() && "ds-choicebox__mark--square"]} aria-hidden="true">
                <Show when={multiple()}><Icon name="check" fallback={check} size={12} class="ds-choicebox__check" /></Show>
              </span>
            </label>
          )}</For>
        </div>
      </div>
    </Show>
  );
}
