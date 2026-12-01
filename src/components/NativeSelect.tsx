import "./NativeSelect.css";
import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface NativeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface NativeSelectGroup {
  label: string;
  disabled?: boolean;
  options: NativeSelectOption[];
}

export interface NativeSelectProps extends Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  /** Options and optgroups; alternatively pass <option> children. */
  options?: (NativeSelectOption | NativeSelectGroup)[];
  /** Adds a disabled, empty first option shown until a value is chosen. */
  placeholder?: string;
  defaultValue?: string;
}

const Opt = (p: { o: NativeSelectOption }) => <option value={p.o.value} disabled={p.o.disabled}>{p.o.label}</option>;

const isGroup = (o: NativeSelectOption | NativeSelectGroup) => "options" in o;

/** Styled native <select>. Use Select for a custom listbox. */
export function NativeSelect(props: NativeSelectProps) {
  const rest = omit(props, "size", "invalid", "options", "placeholder", "class", "children", "defaultValue");
  // Only set `value` when known: assigning undefined clears the selection (selectedIndex -1) instead of keeping the browser default.
  const initial = () => {
    const v = props.value ?? props.defaultValue ?? (props.placeholder ? "" : undefined);
    return v === undefined ? {} : { value: v };
  };
  return (
    <span class={["ds-native-select", `ds-native-select--${props.size ?? "md"}`, props.invalid && "ds-native-select--invalid", props.class]}>
      <select
        {...rest}
        class="ds-native-select__select"
        aria-invalid={props.invalid ? "true" : undefined}
        {...initial()}
      >
        <Show when={props.placeholder}><option value="" disabled>{props.placeholder}</option></Show>
        <Show when={props.options} fallback={props.children}>
          <For each={props.options}>{(o) => (
            <Show when={isGroup(o)} fallback={<Opt o={o as NativeSelectOption} />}>
              <optgroup label={(o as NativeSelectGroup).label} disabled={(o as NativeSelectGroup).disabled}>
                <For each={(o as NativeSelectGroup).options}>{(x) => <Opt o={x} />}</For>
              </optgroup>
            </Show>
          )}</For>
        </Show>
      </select>
      <svg class="ds-native-select__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </span>
  );
}
