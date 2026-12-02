import { DropdownMenu } from "@kobalte/core/dropdown-menu";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Button.css";
import "./Menu.css";
import { RtlLocale, resolvePlacement, useOverlayDir } from "./overlayDir";

export type MenuEntry =
  | { type?: "item"; label: JSX.Element; onSelect?: () => void; disabled?: boolean; danger?: boolean; shortcut?: string; icon?: JSX.Element; href?: string }
  | { type: "separator" }
  | { type: "group"; label: string; items: MenuEntry[] };

export interface MenuProps {
  /** Content of the trigger button (or use `triggerClass` to restyle). */
  trigger: JSX.Element;
  items: MenuEntry[];
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right-start" | "left-start" | "start-start" | "end-start";
  disabled?: boolean;
  triggerClass?: string;
  "aria-label"?: string;
}

/**
 * Renders `MenuEntry` items. Kobalte's DropdownMenu and ContextMenu share the same item, group and
 * separator primitives, so ContextMenu renders its entries with this too.
 */
export function MenuEntries(props: { items: MenuEntry[] }) {
  return <For each={props.items}>{(e) => <Entry entry={e} />}</For>;
}

function Entry(props: { entry: MenuEntry }) {
  const e = props.entry;
  if (e.type === "separator") return <DropdownMenu.Separator class="ds-menu__separator" />;
  if (e.type === "group") {
    return (
      <DropdownMenu.Group class="ds-menu__group">
        <DropdownMenu.GroupLabel class="ds-menu__group-label">{e.label}</DropdownMenu.GroupLabel>
        <MenuEntries items={e.items} />
      </DropdownMenu.Group>
    );
  }
  return (
    <DropdownMenu.Item
      class={["ds-menu__item", e.danger && "ds-menu__item--danger"]}
      disabled={e.disabled}
      onSelect={e.onSelect}
      {...(e.href ? { as: "a", href: e.href } : {})}
    >
      <Show when={e.icon}><span class="ds-menu__icon" aria-hidden="true">{e.icon}</span></Show>
      <span class="ds-menu__label">{e.label}</span>
      <Show when={e.shortcut}><kbd class="ds-menu__shortcut">{e.shortcut}</kbd></Show>
    </DropdownMenu.Item>
  );
}

/** Dropdown menu built on Kobalte's DropdownMenu. */
export function Menu(props: MenuProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><DropdownMenu placement={resolvePlacement(props.placement ?? "bottom-start", dir()) as never} gutter={4}>
      <DropdownMenu.Trigger class={props.triggerClass ?? "ds-btn ds-btn--secondary ds-btn--md ds-btn--square ds-menu__trigger"} disabled={props.disabled} aria-label={props["aria-label"]}>
        {props.trigger}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        {/* Kobalte focuses the first item (keyboard) or the menu (pointer) itself; without this, the focus
            trap's own initial focus lands a frame later and pulls focus off the highlighted item. */}
        <DropdownMenu.Content class="ds-menu" dir={dir()} onOpenAutoFocus={(e: Event) => e.preventDefault()}>
          <MenuEntries items={props.items} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu></RtlLocale>
  );
}
