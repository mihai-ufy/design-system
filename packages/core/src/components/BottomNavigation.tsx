import "./BottomNavigation.css";
import { For, Show, createMemo, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { focusable, isRtl, rovingKeydown } from "./roving";
import { cleanClass, cleanString, hasContent } from "./sanitize";

export interface BottomNavigationItem {
  /** Destination value. A non-blank string or a finite number (stringified); entries without one drop out, duplicates keep the first. */
  value: string | number;
  /** Destination name, shown under the icon and used as the button's accessible name. A blank or non-string label drops the item. */
  label: string;
  /** Icon drawn above the label. Blank or empty icons draw no icon slot. */
  icon?: JSX.Element;
  /** Only boolean `true` counts: the destination cannot be selected. */
  disabled?: boolean;
}

export interface BottomNavigationProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onChange" | "children"> {
  /** Destinations to draw. Non-arrays read as no destinations, and a bar with none draws nothing. */
  items: BottomNavigationItem[];
  /** Selected destination (controlled). Non-strings, blank values and unknown values fall back to the first enabled item. */
  value?: string;
  /** Initially selected destination when uncontrolled. Cleaned the same way as `value`. Default: the first enabled item. */
  defaultValue?: string;
  /** Called with the new value when a destination is pressed, also when controlled. Only a function counts. */
  onChange?: (value: string) => void;
  /** Only boolean `true` counts: show every label. Default false — only the selected destination shows its label (as in MUI). */
  showLabels?: boolean;
  /** "static" stays in flow; "fixed" pins the bar to the bottom edge of the viewport. Default "static"; any other value reads as "static". */
  position?: "static" | "fixed";
  /** Accessible name of the `<nav>`. A blank or non-string name draws no attribute. */
  "aria-label"?: string;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/** A non-blank string, or a finite number stringified: the only values that can name a destination. */
const cleanValue = (raw: unknown): string | undefined =>
  typeof raw === "string" && raw.trim() ? raw : typeof raw === "number" && Number.isFinite(raw) ? String(raw) : undefined;

/**
 * The bottom tab bar: a `<nav>` of equal-width destinations, the selected one marked with
 * `aria-current="page"` and a top indicator. Arrows, Home and End move focus only (navigation
 * happens on activation, so an arrow never changes the destination); the selected destination
 * is the single tab stop. Only boolean `true` disables an item, and the bar draws nothing
 * when it has no usable destinations.
 */
type NormalizedItem = Omit<BottomNavigationItem, "value"> & { value: string };

export function BottomNavigation(props: BottomNavigationProps) {
  const rest = omit(props, "items", "value", "defaultValue", "onChange", "showLabels", "position", "aria-label", "class");
  const items = createMemo<NormalizedItem[]>(() => {
    if (!Array.isArray(props.items)) return [];
    const seen = new Set<string>();
    const out: NormalizedItem[] = [];
    for (const raw of props.items) {
      if (!raw || typeof raw !== "object") continue;
      const r = raw as Partial<BottomNavigationItem> & { value?: unknown; label?: unknown; disabled?: unknown };
      const value = cleanValue(r.value);
      const label = cleanString(r.label);
      if (!value || seen.has(value) || !label) continue;
      seen.add(value);
      out.push({ value, label, ...(hasContent(r.icon) ? { icon: r.icon } : {}), disabled: r.disabled === true });
    }
    return out;
  });
  const valueProp = () => cleanValue(props.value);
  const [rawValue, setValue] = useControllable(
    valueProp,
    untrack(() => cleanValue(props.defaultValue) ?? String((items().find((item) => !item.disabled) ?? items()[0])?.value ?? "")),
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  // The selected item: the value's item when it names an enabled one, else the first enabled item
  // (else, all disabled, the value's item or the first). Never reported back: an unknown or
  // disabled controlled value just falls back for drawing.
  const selected = createMemo(() => {
    const match = items().find((item) => item.value === rawValue());
    return (match && !match.disabled ? match : items().find((item) => !item.disabled) ?? match ?? items()[0])?.value;
  });
  const tabStop = () => {
    const match = items().find((item) => item.value === selected());
    return (match && !match.disabled ? match : items().find((item) => !item.disabled))?.value;
  };
  const position = () => (props.position === "fixed" ? "fixed" : "static");
  const ariaLabel = () => cleanString(props["aria-label"]);
  const select = (item: NormalizedItem) => { if (!item.disabled && item.value !== selected()) setValue(item.value); };
  let nav!: HTMLElement;
  const onKeyDown = (e: KeyboardEvent) => {
    // Focus only: rovingKeydown focuses the arrow/Home/End target. Activation stays with the
    // button's own click (Enter/Space), so moving focus never changes the destination.
    rovingKeydown(e, focusable(nav.querySelectorAll("button")), { rtl: isRtl(nav) });
  };
  return (
    <Show when={items().length > 0}>
      <nav
        {...rest}
        ref={nav}
        aria-label={ariaLabel()}
        onKeyDown={onKeyDown}
        class={["ds-bottom-navigation", `ds-bottom-navigation--${position()}`, props.showLabels === true && "ds-bottom-navigation--labels-all", cleanClass(props.class)]}
      >
        <For each={items()}>
          {(item) => {
            const isSelected = () => item.value === selected();
            return (
              <button
                type="button"
                class={["ds-bottom-navigation__action", isSelected() && "ds-bottom-navigation__action--active"]}
                aria-current={isSelected() ? "page" : undefined}
                aria-label={item.label}
                tabindex={item.value === tabStop() ? 0 : -1}
                disabled={item.disabled}
                onClick={() => select(item)}
              >
                <Show when={hasContent(item.icon)}>
                  <span class="ds-bottom-navigation__icon" aria-hidden="true">{item.icon}</span>
                </Show>
                <span class="ds-bottom-navigation__label">{item.label}</span>
              </button>
            );
          }}
        </For>
      </nav>
    </Show>
  );
}
