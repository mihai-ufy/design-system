import "./NativeSelect.css";
import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";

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
  /** Fill the container's width (default, like the other form fields); `false` sizes the select to its options. */
  fullWidth?: boolean;
}

const Opt = (p: { o: NativeSelectOption }) => <option value={p.o.value} disabled={p.o.disabled}>{p.o.label}</option>;

const isGroup = (o: NativeSelectOption | NativeSelectGroup): o is NativeSelectGroup => "options" in o;

/** Styled native <select>. Use Select for a custom listbox. */
export function NativeSelect(props: NativeSelectProps) {
  const rest = omit(props, "size", "invalid", "options", "placeholder", "class", "children", "defaultValue", "fullWidth");
  // Only set `value` when known: assigning undefined clears the selection (selectedIndex -1) instead of keeping the browser default.
  const initial = () => {
    const v = props.value ?? props.defaultValue ?? (props.placeholder ? "" : undefined);
    return v === undefined ? {} : { value: v };
  };
  return (
    <span class={["ds-native-select", `ds-native-select--${props.size ?? "md"}`, props.invalid && "ds-native-select--invalid", props.fullWidth !== false && "ds-native-select--full", props.class]}>
      <select
        {...rest}
        class="ds-native-select__select"
        aria-invalid={props.invalid ? "true" : undefined}
        {...initial()}
      >
        <Show when={props.placeholder}><option value="" disabled>{props.placeholder}</option></Show>
        <Show when={props.options} fallback={props.children}>
          <For each={props.options}>{(o) => isGroup(o) ? (
            <optgroup label={o.label} disabled={o.disabled}>
              <For each={o.options}>{(x) => <Opt o={x} />}</For>
            </optgroup>
          ) : <Opt o={o} />}</For>
        </Show>
      </select>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-native-select__icon" />
    </span>
  );
}
