import type { JSX } from "@solidjs/web";
import { onCleanup } from "solid-js";
import { MenuEntries, type MenuEntry } from "./Menu";
import { createMenu, MenuContent } from "./menuBase";
import "./Menu.css";
import "./ContextMenu.css";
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

/** Right-click menu on the in-house menu primitive (./menuBase); shares MenuEntry and styling with Menu. */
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
        // Touch: a long press opens it.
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
