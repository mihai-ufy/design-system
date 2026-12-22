import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ButtonProps } from "./Button";
import "./Button.css";
import "./Menu.css";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";
import { createMenu, menuButtonProps, MenuContent, MenuGroup, MenuItem } from "./menuBase";

/**
 * An entry in `items`: an item (a menuitem with an optional icon before the label, a `<kbd>` shortcut hint at its end
 * that binds no key, danger text, or an `href` that makes it a link); `{ type: "separator" }`, an `<hr>`; or
 * `{ type: "group", label, items }`, a `role="group"` named by its visible label. An item's `onSelect` runs on click,
 * Enter or Space, then the menu closes; a disabled one is skipped by the arrow keys and typeahead and can't be selected.
 */
export type MenuEntry =
  | { type?: "item"; label: JSX.Element; onSelect?: () => void; disabled?: boolean; danger?: boolean; shortcut?: string; icon?: JSX.Element; href?: string }
  | { type: "separator" }
  | { type: "group"; label: string; items: MenuEntry[] };

export interface MenuProps {
  /**
   * Content of the trigger button: text or an icon, not a control (it ends up inside the `<button>`). Restyle the
   * button with `triggerVariant` / `triggerSize` / `triggerShape`.
   */
  trigger: JSX.Element;
  /** Items, separators and groups. */
  items: MenuEntry[];
  /** Where the menu opens (default "bottom-start"); start and end follow the text direction; it flips when there is no room. */
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right-start" | "left-start" | "start-start" | "end-start";
  /** Disables the trigger button (native disabled), so the menu can't open (default false). */
  disabled?: boolean;
  /** Button variant of the trigger (default "secondary"). */
  triggerVariant?: ButtonProps["variant"];
  /** Button size of the trigger (default "md"). */
  triggerSize?: ButtonProps["size"];
  /** Button shape of the trigger (default "square"); "circle" for an icon-only trigger such as "⋯". */
  triggerShape?: ButtonProps["shape"];
  /** Replaces the trigger's classes entirely, `ds-menu__trigger` included (overrides `triggerVariant` / `triggerSize` / `triggerShape`). */
  triggerClass?: string;
  /** Names the trigger and so the menu, which is labelled by its trigger; give one to an icon-only trigger. */
  "aria-label"?: string;
}

/**
 * Cleans `items` the way a menu needs them, so a degenerate list can never crash render, draw a phantom or
 * unnamed item, or run a `javascript:` href: non-arrays read as none, non-object entries, items without a usable
 * label and groups with no usable entries drop out, only boolean `true` disables or marks danger, only a function
 * counts as `onSelect`, and only a non-blank string counts as a shortcut.
 */
export function cleanMenuEntries(items: unknown): MenuEntry[] {
  if (!Array.isArray(items)) return [];
  const out: MenuEntry[] = [];
  for (const e of items) {
    if (!e || typeof e !== "object") continue;
    const entry = e as Record<string, unknown>;
    if (entry.type === "separator") { out.push({ type: "separator" }); continue; }
    if (entry.type === "group") {
      const inner = cleanMenuEntries(entry.items);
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
 * Whether any entry can be selected: a non-disabled item, or a group holding one (recursively). A menu with
 * nothing selectable would open empty and strand focus in it, so callers keep their trigger disabled instead.
 */
export function hasSelectableMenuEntry(items: MenuEntry[]): boolean {
  return items.some((e) => e.type === "group" ? hasSelectableMenuEntry(e.items) : e.type !== "separator" && !e.disabled);
}

/** Renders `MenuEntry` items inside a menu (./menuBase); ContextMenu renders its entries with this too. */
export function MenuEntries(props: { items: MenuEntry[] }) {
  const clean = createMemo(() => cleanMenuEntries(props.items));
  return <For each={clean()}>{(e) => <Entry entry={e} />}</For>;
}

function Entry(props: { entry: MenuEntry }) {
  const e = props.entry;
  if (e.type === "separator") return <hr class="ds-menu__separator" />;
  if (e.type === "group") return <MenuGroup class="ds-menu__group" label={e.label}><MenuEntries items={e.items} /></MenuGroup>;
  return (
    <MenuItem class={["ds-menu__item", e.danger && "ds-menu__item--danger"]} disabled={e.disabled} onSelect={e.onSelect} href={e.href}>
      <Show when={e.icon}><span class="ds-menu__icon" aria-hidden="true">{e.icon}</span></Show>
      <span class="ds-menu__label">{e.label}</span>
      <Show when={e.shortcut}><kbd class="ds-menu__shortcut">{e.shortcut}</kbd></Show>
    </MenuItem>
  );
}

/**
 * A button that opens a dropdown menu of `items`, on the in-house menu primitive (./menuBase). There is no `class` prop
 * and no other attribute is forwarded.
 */
export function Menu(props: MenuProps) {
  const dir = useOverlayDir();
  const m = createMenu({ placement: () => resolvePlacement(props.placement ?? "bottom-start", dir()) as Placement, dir });
  return (
    <>
      <button
        type="button"
        {...menuButtonProps(m, () => props.disabled)}
        {...m.dataset()}
        class={props.triggerClass ?? ["ds-btn", `ds-btn--${props.triggerVariant ?? "secondary"}`, `ds-btn--${props.triggerSize ?? "md"}`, `ds-btn--${props.triggerShape ?? "square"}`, "ds-menu__trigger"]}
        disabled={props.disabled}
        aria-label={props["aria-label"]}
      >
        {props.trigger}
      </button>
      <MenuContent menu={m} class="ds-menu" dir={dir()}>
        <MenuEntries items={props.items} />
      </MenuContent>
    </>
  );
}
