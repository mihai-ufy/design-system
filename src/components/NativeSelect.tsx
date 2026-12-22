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

/** A non-blank string, or undefined: a blank or non-string name would leave the select unnamed. As in TextField. */
const named = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);
/** A non-blank string identifier (id, name, class), trimmed, or undefined: `id="  "`/`class={123}` leak verbatim. */
const cleanId = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export interface NativeSelectProps extends Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "size" | "multiple"> {
  /** Control height and font size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Danger border and `aria-invalid`. Only boolean `true` counts. */
  invalid?: boolean;
  /** Options and optgroups; alternatively pass <option> children. Entries without a usable value or a non-blank label are dropped, and an empty or unusable list falls back to children. */
  options?: (NativeSelectOption | NativeSelectGroup)[];
  /** Adds a disabled, empty first option shown until a value is chosen. A blank one draws no placeholder option. */
  placeholder?: string;
  /** Initially selected value. An unknown value reads as the first option. */
  defaultValue?: string;
  /** Fill the container's width (default, like the other form fields); `false` sizes the select to its options. */
  fullWidth?: boolean;
}

interface CleanOption { value: string; label: string; disabled?: boolean }
type CleanEntry = CleanOption | { group: string; disabled?: boolean; options: CleanOption[] };

const Opt = (p: { o: CleanOption }) => <option value={p.o.value} disabled={p.o.disabled}>{p.o.label}</option>;

/** A usable option: a string or finite-number value and a non-blank string label. */
function cleanOption(o: unknown): CleanOption | undefined {
  if (!o || typeof o !== "object") return undefined;
  const r = o as Record<string, unknown>;
  const value = typeof r.value === "string" ? r.value : typeof r.value === "number" && Number.isFinite(r.value) ? String(r.value) : undefined;
  if (value === undefined || typeof r.label !== "string" || !r.label.trim()) return undefined;
  return { value, label: r.label, disabled: r.disabled ? true : undefined };
}

/**
 * Cleaned `options`, or undefined when there is nothing usable to draw from them (a non-array, or every entry
 * dropped), so the caller falls back to <option> children. A group with a blank label flattens into its options
 * rather than drawing a nameless optgroup; an empty group draws nothing.
 */
function cleanOptions(raw: unknown): CleanEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: CleanEntry[] = [];
  for (const entry of raw) {
    if (entry && typeof entry === "object" && Array.isArray((entry as { options?: unknown }).options)) {
      const options = ((entry as { options: unknown[] }).options.map(cleanOption).filter((o): o is CleanOption => o !== undefined));
      if (!options.length) continue;
      const label = (entry as { label?: unknown }).label;
      if (typeof label === "string" && label.trim()) out.push({ group: label, disabled: (entry as { disabled?: unknown }).disabled ? true : undefined, options });
      else out.push(...options);
    } else {
      const o = cleanOption(entry);
      if (o) out.push(o);
    }
  }
  return out.length ? out : undefined;
}

/** Styled native <select>. Use Select for a custom listbox. */
export function NativeSelect(props: NativeSelectProps) {
  // `multiple` is not part of the props (single choice only), but a JS caller can still pass it: drop it here so it never reaches the select.
  const { multiple: _multiple, ...own } = props as NativeSelectProps & { multiple?: unknown };
  void _multiple;
  // `disabled`, `required`, `id`, `name` and the aria names are re-applied below, cleaned: as boolean attributes
  // `disabled="false"` still disables (and `required="false"` still requires), and a blank or non-string
  // `aria-label`/`id`/`name` would leave the select unnamed or break a `label[for]` lookup.
  const rest = omit(own, "size", "invalid", "options", "placeholder", "class", "children", "defaultValue", "value", "fullWidth", "disabled", "required", "aria-label", "aria-labelledby", "id", "name");
  const cleaned = () => cleanOptions(props.options);
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const placeholder = () => (typeof props.placeholder === "string" && props.placeholder.trim() ? props.placeholder : undefined);
  // Only set `value` when known: assigning undefined clears the selection (selectedIndex -1) instead of keeping the browser default.
  const initial = () => {
    const v = props.value ?? props.defaultValue;
    if (typeof v === "string" || typeof v === "number") {
      const entries = cleaned();
      // With children the values are the caller's own markup, so pass the value through as before; with
      // `options`, an unknown value matches nothing and would leave selectedIndex -1, so drop it and let
      // the browser pick the first option instead.
      if (!entries) return { value: String(v) };
      const values = new Set(entries.flatMap((e) => ("group" in e ? e.options.map((o) => o.value) : [e.value])));
      if (placeholder()) values.add("");
      return values.has(String(v)) ? { value: String(v) } : {};
    }
    return placeholder() ? { value: "" } : {};
  };
  return (
    <span class={["ds-native-select", `ds-native-select--${size()}`, props.invalid === true && "ds-native-select--invalid", props.fullWidth !== false && "ds-native-select--full", cleanId(props.class)]}>
      <select
        {...rest}
        class="ds-native-select__select"
        disabled={props.disabled === true}
        required={props.required === true}
        id={cleanId(props.id)}
        name={cleanId(props.name)}
        aria-label={named(props["aria-label"])}
        aria-labelledby={named(props["aria-labelledby"])}
        aria-invalid={props.invalid === true ? "true" : undefined}
        {...initial()}
      >
        <Show when={placeholder()}>{(ph) => <option value="" disabled>{ph()}</option>}</Show>
        <Show when={cleaned()} fallback={props.children}>
          <For each={cleaned()}>{(o) => "group" in o ? (
            <optgroup label={o.group} disabled={o.disabled}>
              <For each={o.options}>{(x) => <Opt o={x} />}</For>
            </optgroup>
          ) : <Opt o={o} />}</For>
        </Show>
      </select>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-native-select__icon" />
    </span>
  );
}
