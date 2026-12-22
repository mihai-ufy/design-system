import { createMemo, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "./Button";
import { Menu, type MenuEntry } from "./Menu";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";
import "./SplitButton.css";

export interface SplitButtonProps extends Omit<ButtonProps, "shape" | "suffix"> {
  /** Secondary actions shown in the dropdown. Non-arrays read as no items; unusable entries drop out. */
  items: MenuEntry[];
  /** Accessible name of the dropdown toggle, which also names the menu it opens (default "More actions"). A blank one reads as the default. */
  menuLabel?: string;
  children?: JSX.Element;
}

const VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;
const SIZES = ["sm", "md", "lg"] as const;

/**
 * Cleans `items` the way `Menu` needs them: non-arrays read as none, non-object entries, items without a label,
 * groups with no usable entries and blank group labels drop out, only boolean `true` disables, only a function
 * counts as `onSelect`, and `javascript:` hrefs are dropped (the item stays, as a plain menuitem).
 */
function cleanItems(items: unknown): MenuEntry[] {
  if (!Array.isArray(items)) return [];
  const out: MenuEntry[] = [];
  for (const e of items) {
    if (!e || typeof e !== "object") continue;
    const entry = e as Record<string, unknown>;
    if (entry.type === "separator") { out.push({ type: "separator" }); continue; }
    if (entry.type === "group") {
      const inner = cleanItems(entry.items);
      if (inner.length) {
        const label = typeof entry.label === "string" && entry.label.trim() ? entry.label : undefined;
        out.push({ type: "group", ...(label ? { label } : {}), items: inner } as MenuEntry);
      }
      continue;
    }
    if (entry.label === undefined || entry.label === null || (typeof entry.label === "string" && !entry.label.trim())) continue;
    const item: Extract<MenuEntry, { type?: "item" }> = { label: entry.label as JSX.Element, disabled: entry.disabled === true };
    if (typeof entry.onSelect === "function") item.onSelect = entry.onSelect as () => void;
    if (typeof entry.href === "string" && entry.href.trim() && !/^\s*javascript:/i.test(entry.href)) item.href = entry.href;
    if (entry.danger === true) item.danger = true;
    if (typeof entry.shortcut === "string" && entry.shortcut.trim()) item.shortcut = entry.shortcut;
    if (entry.icon !== undefined && entry.icon !== null) item.icon = entry.icon as JSX.Element;
    out.push(item);
  }
  return out;
}

/**
 * An entry is selectable unless it is a separator, a disabled item or a group holding only unselectable entries
 * (recursively). A toggle with nothing selectable would open an empty menu and strand focus in it, so it stays
 * disabled instead.
 */
function hasSelectable(items: MenuEntry[]): boolean {
  return items.some((e) => e.type === "group" ? hasSelectable(e.items) : e.type !== "separator" && !e.disabled);
}

/**
 * Primary action button joined to a dropdown of related actions. `variant`, `size` and `disabled` apply to both halves
 * and `class` to the wrapper; every other Button prop (`onClick`, `loading`, `style`…) goes to the main button.
 * Unknown `variant`/`size` read as `"primary"`/`"md"` and only boolean `true` disables or stretches (`fullWidth`).
 * `fullWidth` stretches the wrapper (the main button takes what the toggle leaves); with no selectable `items`, the
 * toggle is disabled and the main button still works.
 */
export function SplitButton(props: SplitButtonProps) {
  const rest = omit(props, "items", "menuLabel", "class", "variant", "size", "disabled", "fullWidth");
  const clean = createMemo(() => cleanItems(props.items));
  const variant = () => (VARIANTS as readonly string[]).includes(props.variant ?? "") ? props.variant! : "primary";
  const size = () => (SIZES as readonly string[]).includes(props.size ?? "") ? props.size! : "md";
  const isDisabled = () => props.disabled === true;
  const isFull = () => props.fullWidth === true;
  const menuLabel = () => (typeof props.menuLabel === "string" && props.menuLabel.trim() ? props.menuLabel.trim() : "More actions");
  return (
    <span class={["ds-split", `ds-split--${size()}`, isFull() && "ds-split--full", props.class]}>
      <Button {...rest} variant={variant()} size={size()} shape="square" suffix={undefined} disabled={isDisabled()} fullWidth={isFull()} class="ds-split__main" />
      <Menu
        items={clean()}
        placement="bottom-end"
        disabled={isDisabled() || !hasSelectable(clean())}
        aria-label={menuLabel()}
        triggerClass={`ds-btn ds-btn--${variant()} ds-btn--${size()} ds-btn--square ds-split__toggle`}
        trigger={<Icon name="chevron-down" fallback={chevronDown} size="sm" />}
      />
    </span>
  );
}
