import type { JSX } from "@solidjs/web";
import { onCleanup } from "solid-js";
import { MenuEntries, type MenuEntry } from "./Menu";
import { createMenu, MenuContent } from "./menuBase";
import "./Menu.css";
import "./ContextMenu.css";
import { useOverlayDir } from "./overlayDir";

export interface ContextMenuProps {
  /** The trigger area's content; a right-click on it, or a touch or pen press held for 700 ms, opens the menu. */
  children: JSX.Element;
  /** Items, separators and groups, as in Menu. */
  items: MenuEntry[];
  /** Leaves the browser's own menu: right-click and long press don't open this one. Default false. */
  disabled?: boolean;
  /** Replaces the trigger area's class (`ds-context-menu__trigger`, a dashed box at least 120px tall) and its styles. */
  triggerClass?: string;
}

/**
 * Right-click menu on the in-house menu primitive (./menuBase); shares MenuEntry and styling with Menu. The children
 * are wrapped in a `<div>`, the trigger area (`data-expanded` while open, `data-disabled`). The menu opens at the
 * pointer, to its right (left in RTL), with focus on the menu itself, and is named by the trigger area's text.
 */
export function ContextMenu(props: ContextMenuProps) {
  const dir = useOverlayDir();
  const m = createMenu({ placement: () => (dir() === "rtl" ? "left-start" : "right-start"), dir, gutter: 0 });
  /** Opens at a viewport point. */
  const openAt = (x: number, y: number) => {
    m.setPoint({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0), contextElement: m.trigger() });
    m.show("content");
  };
  let press: ReturnType<typeof setTimeout> | undefined;
  const cancelPress = () => { clearTimeout(press); press = undefined; };
  onCleanup(cancelPress);
  return (
    <>
      <div
        ref={m.setTrigger}
        id={m.triggerId}
        class={props.triggerClass ?? "ds-context-menu__trigger"}
        data-expanded={m.open() ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        onContextMenu={(e) => {
          if (props.disabled) return;
          e.preventDefault();
          cancelPress();
          openAt(e.clientX, e.clientY);
        }}
        // Touch and pen: a press held for 700 ms opens it; moving, lifting or a right-click before then cancels it.
        onPointerDown={(e) => {
          if (props.disabled || e.pointerType === "mouse") return;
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
