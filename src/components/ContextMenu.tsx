import { ContextMenu as KContextMenu } from "@kobalte/core/context-menu";
import type { JSX } from "@solidjs/web";
import { MenuEntries, type MenuEntry } from "./Menu";
import { keepMenuAutoFocus, keepMovedFocus } from "./menuFocus";
import "./Menu.css";
import "./ContextMenu.css";
import { RtlLocale } from "./rtlLocale";
import { useOverlayDir } from "./overlayDir";

export interface ContextMenuProps {
  /** The area that responds to right-click (or long-press on touch). */
  children: JSX.Element;
  items: MenuEntry[];
  /** Disable the custom menu so the native one shows. */
  disabled?: boolean;
  /** Replaces the default trigger area styling. */
  triggerClass?: string;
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
        <KContextMenu.Content class="ds-menu" dir={dir()} onOpenAutoFocus={keepMenuAutoFocus} onCloseAutoFocus={keepMovedFocus}>
          <MenuEntries items={props.items} />
        </KContextMenu.Content>
      </KContextMenu.Portal>
    </KContextMenu></RtlLocale>
  );
}
