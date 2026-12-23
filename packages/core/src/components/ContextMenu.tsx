import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, onCleanup } from "solid-js";
import { cleanMenuEntries, hasSelectableMenuEntry, MenuEntries, type MenuEntry } from "./Menu";
import { createMenu, MenuContent } from "./menuBase";
import "./Menu.css";
import "./ContextMenu.css";
import { useOverlayDir } from "./overlayDir";

export interface ContextMenuProps {
  /** The trigger area's content; a right-click on it, or a touch or pen press held for 700 ms, opens the menu. */
  children: JSX.Element;
  /** Items, separators and groups, as in Menu. Non-arrays read as no items; unusable entries drop out. */
  items: MenuEntry[];
  /** Leaves the browser's own menu: right-click and long press don't open this one. Only boolean `true` disables. Default false. */
  disabled?: boolean;
  /** Replaces the trigger area's class (`ds-context-menu__trigger`, a dashed box at least 120px tall) and its styles. A blank or non-string value reads as the default, as in `Popover`/`Menu`. */
  triggerClass?: string;
}

/**
 * Right-click menu on the in-house menu primitive (./menuBase); shares MenuEntry and styling with Menu. The children
 * are wrapped in a `<div>`, the trigger area (`data-expanded` while open, `data-disabled`). The menu opens at the
 * pointer, to its right (left in RTL), with focus on the menu itself, and is named by the trigger area's text.
 * With nothing selectable, or a non-finite pointer point, it does not open and the browser's menu shows instead.
 */
export function ContextMenu(props: ContextMenuProps) {
  const dir = useOverlayDir();
  const m = createMenu({ placement: () => (dir() === "rtl" ? "left-start" : "right-start"), dir, gutter: 0 });
  const isDisabled = () => props.disabled === true;
  // A blank triggerClass would unstyle the trigger; fall back to the default class, as in Popover/Menu.
  const triggerClass = () => (typeof props.triggerClass === "string" && props.triggerClass.trim() ? props.triggerClass : "ds-context-menu__trigger");
  const clean = createMemo(() => cleanMenuEntries(props.items));
  /** Disabling while open closes the menu, so it cannot stay open over a disabled area. */
  createEffect(() => [isDisabled(), m.open()], ([d, isOpen]) => { if (d && isOpen) m.hide(); });
  /** Opens at a viewport point; returns whether it opened. */
  const openAt = (x: number, y: number): boolean => {
    if (isDisabled() || !Number.isFinite(x) || !Number.isFinite(y) || !hasSelectableMenuEntry(clean())) return false;
    m.setPoint({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0), contextElement: m.trigger() });
    m.show("content");
    return true;
  };
  let press: ReturnType<typeof setTimeout> | undefined;
  const cancelPress = () => { clearTimeout(press); press = undefined; };
  onCleanup(cancelPress);
  return (
    <>
      <div
        ref={m.setTrigger}
        id={m.triggerId}
        class={triggerClass()}
        data-expanded={m.open() ? "" : undefined}
        data-disabled={isDisabled() ? "" : undefined}
        onContextMenu={(e) => {
          cancelPress();
          // Only take the browser's menu when this one opens; with nothing selectable it stays for the user.
          if (openAt(e.clientX, e.clientY)) e.preventDefault();
        }}
        // Touch and pen: a press held for 700 ms opens it; moving, lifting or a right-click before then cancels it.
        onPointerDown={(e) => {
          if (isDisabled() || e.pointerType === "mouse") return;
          const { clientX, clientY } = e;
          cancelPress();
          press = setTimeout(() => openAt(clientX, clientY), 700);
        }}
        onPointerMove={cancelPress}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
      >
        {props.children}
      </div>
      <MenuContent menu={m} class="ds-menu" dir={dir()}>
        <MenuEntries items={props.items} />
      </MenuContent>
    </>
  );
}
