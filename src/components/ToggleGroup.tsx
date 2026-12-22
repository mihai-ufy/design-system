import "./Toggle.css";
import "./ToggleGroup.css";
import { createMemo, createSignal, For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { callHandler } from "./callHandler";
import { focusable, isRtl, rovingKeydown } from "./roving";

export interface ToggleGroupItem {
  value: string;
  label: JSX.Element;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface ToggleGroupProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  /** The toggle buttons. Entries without a non-blank string `value`, a usable `label` (or a non-blank `aria-label`), and
   *  duplicate values (first wins) draw nothing; a non-array reads as no items. */
  items: ToggleGroupItem[];
  /** "single" allows one pressed item (default), "multiple" allows any number. Any other value reads as "single". */
  type?: "single" | "multiple";
  /** Pressed value: a string for single, a string[] for multiple. Passing it, even as undefined (nothing pressed), makes the group controlled.
   *  Only values naming an item count; duplicates drop out and single keeps the first. */
  value?: string | string[];
  /** Initial pressed value when uncontrolled. Only values naming an item count; duplicates drop out and single keeps the first. */
  defaultValue?: string | string[];
  /** Receives a string (or undefined when cleared) for single, a string[] for multiple. Only a function counts. */
  onChange?: (value: string | string[] | undefined) => void;
  /** Default "default"; "outline" adds borders. Any other value reads as "default". */
  variant?: "default" | "outline";
  /** Item height, padding and font size. Default "md". Any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Layout and arrow-key axis. Default "horizontal". Any other value reads as "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Only boolean `true` disables every item (and, on an item, that item). */
  disabled?: boolean;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Collapse. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string, or undefined: a whitespace-only name would name nothing. */
const named = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/**
 * A set of toggle buttons sharing one selection model. The group is one tab stop (the last focused item, else the
 * first pressed, else the first enabled); arrow keys move between items (mirrored in RTL), Home/End jump to the ends,
 * Space/Enter toggle.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "items", "type", "value", "defaultValue", "onChange", "variant", "size", "orientation", "disabled", "class", "onKeyDown", "aria-label");
  const multiple = () => props.type === "multiple";
  const variant = () => (props.variant === "outline" ? "outline" : "default");
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const orientation = () => (props.orientation === "vertical" ? "vertical" : "horizontal");
  // Usable items only: an entry with a blank label and no name would draw an unnamed button, and a duplicate
  // value would press (and tab to) two buttons for one selection.
  const items = createMemo<ToggleGroupItem[]>(() => {
    if (!Array.isArray(props.items)) return [];
    const seen = new Set<string>(), out: ToggleGroupItem[] = [];
    for (const raw of props.items) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as ToggleGroupItem;
      if (typeof item.value !== "string" || !item.value.trim() || seen.has(item.value)) continue;
      const ariaLabel = named(item["aria-label"]);
      if (!hasContent(item.label) && !ariaLabel) continue;
      seen.add(item.value);
      out.push({ value: item.value, label: item.label, disabled: item.disabled === true, ...(ariaLabel ? { "aria-label": ariaLabel } : {}) });
    }
    return out;
  });
  const asList = (v: string | string[] | null | undefined) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  // Only values naming a usable item: a stale, blank or doubled value would otherwise press nothing visible
  // yet leak back through onChange on the next toggle.
  const cleanList = (raw: unknown): string[] => {
    const known = new Set(items().map((item) => item.value));
    if (typeof raw === "string") return known.has(raw) ? [raw] : [];
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>(), out: string[] = [];
    for (const v of raw) if (typeof v === "string" && v.trim() && known.has(v) && !seen.has(v)) { seen.add(v); out.push(v); }
    return out;
  };
  const cleanValue = (raw: unknown): string | string[] | null => (multiple() ? cleanList(raw) : (cleanList(raw)[0] ?? null));
  // A cleared single group reports `undefined`, so a controlled `value={undefined}` means "nothing pressed" (null here),
  // not "uncontrolled"; otherwise a stale internal value would show up once the parent clears it.
  const [value, setValue] = useControllable<string | string[] | null | undefined>(
    () => ("value" in props ? (props.value === undefined ? null : cleanValue(props.value)) : undefined),
    multiple() ? cleanList(props.defaultValue) : cleanList(props.defaultValue)[0],
    (v) => { if (typeof props.onChange === "function") props.onChange(v ?? undefined); },
  );
  const pressed = createMemo(() => asList(value()));
  const isDisabled = (item: ToggleGroupItem) => item.disabled === true || props.disabled === true;
  const toggle = (item: ToggleGroupItem) => {
    if (isDisabled(item)) return;
    const on = pressed().includes(item.value);
    if (multiple()) setValue(on ? pressed().filter((v) => v !== item.value) : [...pressed(), item.value]);
    else setValue(on ? undefined : item.value);
  };
  const [focused, setFocused] = createSignal<string>();
  const tabStop = createMemo(() => {
    const enabled = items().filter((item) => !isDisabled(item));
    return (enabled.find((item) => item.value === focused()) ?? enabled.find((item) => pressed().includes(item.value)) ?? enabled[0])?.value;
  });
  let group!: HTMLDivElement;
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    callHandler(props.onKeyDown, e);
    if (!e.defaultPrevented) rovingKeydown(e, focusable(group.querySelectorAll(":scope > button")), { orientation: orientation(), rtl: isRtl(group) });
  };
  return (
    <div
      role="group"
      {...rest}
      aria-label={named(props["aria-label"])}
      ref={group}
      data-orientation={orientation()}
      data-type={multiple() ? "multiple" : "single"}
      class={["ds-togglegroup", `ds-togglegroup--${variant()}`, `ds-togglegroup--${orientation()}`, typeof props.class === "string" && props.class.trim() ? props.class : undefined]}
      onKeyDown={onKeyDown}
    >
      <For each={items()}>{(item) => (
        <button
          type="button"
          data-value={item.value}
          aria-pressed={pressed().includes(item.value) ? "true" : "false"}
          aria-label={item["aria-label"]}
          disabled={isDisabled(item)}
          tabindex={item.value === tabStop() ? 0 : -1}
          data-pressed={pressed().includes(item.value) ? "" : undefined}
          data-disabled={isDisabled(item) ? "" : undefined}
          data-orientation={orientation()}
          class={["ds-toggle", `ds-toggle--${variant()}`, `ds-toggle--${size()}`]}
          onFocus={() => setFocused(item.value)}
          onClick={(e) => { e.currentTarget.focus(); toggle(item); }}
        >
          {item.label}
        </button>
      )}</For>
    </div>
  );
}
