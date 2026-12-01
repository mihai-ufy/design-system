import { ContextMenu as KContextMenu } from "@kobalte/core/context-menu";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { MenuEntry } from "./Menu";
import "./Menu.css";
import "./ContextMenu.css";
import { RtlLocale, useOverlayDir } from "./overlayDir";

export interface ContextMenuProps {
  /** The area that responds to right-click (or long-press on touch). */
  children: JSX.Element;
  items: MenuEntry[];
  /** Disable the custom menu so the native one shows. */
  disabled?: boolean;
  /** Replaces the default trigger area styling. */
  triggerClass?: string;
}

function Entry(props: { entry: MenuEntry }) {
  const e = props.entry;
  if (e.type === "separator") return <KContextMenu.Separator class="ds-menu__separator" />;
  if (e.type === "group") {
    return (
      <KContextMenu.Group class="ds-menu__group">
        <KContextMenu.GroupLabel class="ds-menu__group-label">{e.label}</KContextMenu.GroupLabel>
        <For each={e.items}>{(i) => <Entry entry={i} />}</For>
      </KContextMenu.Group>
    );
  }
  return (
    <KContextMenu.Item
      class={`ds-menu__item${e.danger ? " ds-menu__item--danger" : ""}`}
      disabled={e.disabled}
      onSelect={e.onSelect}
      {...(e.href ? { as: "a", href: e.href } : {})}
    >
      <Show when={e.icon}><span class="ds-menu__icon" aria-hidden="true">{e.icon}</span></Show>
      <span class="ds-menu__label">{e.label}</span>
      <Show when={e.shortcut}><kbd class="ds-menu__shortcut">{e.shortcut}</kbd></Show>
    </KContextMenu.Item>
  );
}

/** Right-click menu built on Kobalte's ContextMenu; shares MenuEntry and styling with Menu. */
export function ContextMenu(props: ContextMenuProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><KContextMenu>
      <KContextMenu.Trigger class={props.triggerClass ?? "ds-context-menu__trigger"} disabled={props.disabled}>
        {props.children}
      </KContextMenu.Trigger>
      <KContextMenu.Portal>
        <KContextMenu.Content class="ds-menu" dir={dir()}>
          <For each={props.items}>{(e) => <Entry entry={e} />}</For>
        </KContextMenu.Content>
      </KContextMenu.Portal>
    </KContextMenu></RtlLocale>
  );
}
