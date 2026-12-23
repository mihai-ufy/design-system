import { createContext, createEffect, createSignal, createUniqueId, omit, onCleanup, Show, useContext } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import type { Direction } from "./Direction";
import { createFloating, type Placement, type VirtualElement } from "./floating";
import { createLayer } from "./layer";
import { useControllable } from "./useControllable";

/**
 * In-house menu primitive behind Menu (and SplitButton, which renders a Menu), ContextMenu, Menubar and the AI model
 * selectors: a portaled `role="menu"` labelled by its trigger, `menuitem` / `menuitemcheckbox` / `menuitemradio` items
 * with `data-highlighted` and `data-disabled`, and `aria-expanded` / `data-expanded` on triggers.
 *
 * Keyboard: Enter, Space and ArrowDown on a trigger open with the first item focused, ArrowUp with the last; in the menu
 * the arrows move (wrapping, skipping disabled items), Home/End jump, typing a letter jumps to the next item starting
 * with it, Enter and Space select, Tab stays put, Escape closes every menu and focus returns to the trigger. A submenu
 * opens on hover, Enter, Space or the arrow toward it and closes with the arrow back. A press or focus outside closes.
 */
type Focus = "first" | "last" | "content" | "none";
type Class = JSX.HTMLAttributes<HTMLDivElement>["class"];

export interface MenuOptions {
  open?: () => boolean | undefined;
  onOpenChange?: (open: boolean) => void;
  placement: () => Placement;
  dir: () => Direction;
  gutter?: number;
  alignOffset?: number;
  /** The menu this one is a submenu of. */
  parent?: MenuState;
  /** A menubar menu: the arrows that leave a menu move to the previous or next one. */
  bar?: { move: (from: MenuState, step: 1 | -1) => void };
}

export interface MenuState {
  o: MenuOptions;
  id: string;
  triggerId: string;
  open: () => boolean;
  trigger: () => HTMLElement | undefined;
  setTrigger: (el: HTMLElement | undefined) => void;
  content: () => HTMLElement | undefined;
  setContent: (el: HTMLElement | undefined) => void;
  /** Where a context menu opened. */
  point: () => VirtualElement | undefined;
  setPoint: (p: VirtualElement | undefined) => void;
  /** Where focus goes when the content appears. */
  focus: Focus;
  /** The open submenu, if any. */
  sub: MenuState | undefined;
  /** Where the pointer last was over the content, and whether it was moving right (toward a submenu, or away). */
  pointerX: number;
  pointerRight: boolean;
  /** Opens (or, when open, refocuses) the menu. */
  show(focus?: Focus): void;
  hide(): void;
  /** Closes this menu and the menus it is a submenu of. */
  closeAll(): void;
  /** Trigger state: `aria-expanded`, `aria-controls`, `data-expanded`. */
  dataset(): { "aria-expanded": "true" | "false"; "data-expanded": string | undefined; "aria-controls": string | undefined };
}

export function createMenu(o: MenuOptions): MenuState {
  const [open, setOpen] = useControllable(() => o.open?.(), false, (v) => o.onOpenChange?.(v));
  const [trigger, setTrigger] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [content, setContent] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [point, setPoint] = createSignal<VirtualElement | undefined>(undefined, { ownedWrite: true });
  const id = `ds-menu-${createUniqueId()}`;
  const m: MenuState = {
    o,
    id,
    triggerId: `${id}-trigger`,
    open,
    trigger,
    setTrigger,
    content,
    setContent,
    point,
    setPoint,
    focus: "content",
    sub: undefined,
    pointerX: 0,
    pointerRight: true,
    show(focus = "content") {
      m.focus = focus;
      if (open()) focusIn(m);
      else setOpen(true);
    },
    hide() { if (open()) setOpen(false); },
    closeAll() {
      let root: MenuState = m;
      while (root.o.parent) root = root.o.parent;
      root.hide();
    },
    dataset: () => ({ "aria-expanded": open() ? "true" : "false", "data-expanded": open() ? "" : undefined, "aria-controls": open() ? id : undefined }),
  };
  return m;
}

const MenuContext = createContext<MenuState>();
export const useMenu = () => useContext(MenuContext)!;

/** Enabled items of a menu, in order. */
const itemsOf = (content: HTMLElement) => [...content.querySelectorAll<HTMLElement>("[data-menu-item]:not([data-disabled])")];

function focusIn(m: MenuState) {
  const go = () => {
    const el = m.content();
    if (!el || m.focus === "none") return;
    const items = itemsOf(el);
    const target = m.focus === "first" ? items[0] : m.focus === "last" ? items[items.length - 1] : undefined;
    (target ?? el).focus({ preventScroll: true });
  };
  // Focus that was in the menu this one replaced (a menubar switching menus on hover) is nowhere: take it at once, as
  // the pointer's next event may come before any timer.
  queueMicrotask(() => { const a = document.activeElement; if (!a || a === document.body) go(); });
  // After the event that opened it: a mouse press on the trigger would otherwise move focus back to the trigger.
  setTimeout(go);
}

/** Trigger handlers for a menu button (Menu, and so SplitButton; the model selectors). Spread with `m.dataset()`. */
export function menuButtonProps(m: MenuState, disabled: () => boolean | undefined) {
  let pointer = "";
  return {
    ref: m.setTrigger,
    id: m.triggerId,
    "aria-haspopup": "true" as const,
    onPointerDown: (e: PointerEvent) => {
      pointer = e.pointerType;
      if (!disabled() && e.pointerType !== "touch" && e.button === 0 && !e.ctrlKey) m.open() ? m.hide() : m.show("content");
    },
    onClick: () => { if (pointer === "touch" && !disabled()) m.open() ? m.hide() : m.show("content"); pointer = ""; },
    onKeyDown: (e: KeyboardEvent) => {
      if (disabled()) return;
      const focus = e.key === "ArrowUp" ? "last" : ["Enter", " ", "ArrowDown"].includes(e.key) ? "first" : undefined;
      if (!focus) return;
      e.preventDefault();
      e.stopPropagation();
      m.show(focus);
    },
  };
}

/** The portaled `role="menu"` panel, while open. */
export function MenuContent(props: { menu: MenuState; class?: Class; dir?: Direction; children?: JSX.Element }) {
  return <Show when={props.menu.open()}><Portal><Panel {...props} /></Portal></Show>;
}

function Panel(props: { menu: MenuState; class?: Class; dir?: Direction; children?: JSX.Element }) {
  const m = props.menu;
  const [el, setEl] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  createFloating(() => m.point() ?? m.trigger(), el, () => ({
    placement: m.o.placement(),
    gutter: m.o.gutter ?? 4,
    alignOffset: m.o.alignOffset,
    dir: m.o.dir(),
    fit: true,
  }));
  createEffect(el, (content) => {
    if (!content) return;
    m.setContent(content);
    const parent = m.o.parent;
    if (parent) parent.sub = m;
    /** `node` is in this menu chain's own content (a parent menu): closing this submenu is enough. */
    const inChain = (node: EventTarget | null) => {
      for (let p = parent; p; p = p.o.parent) if (node instanceof Node && p.content()?.contains(node)) return true;
      return false;
    };
    const unlayer = createLayer(content, {
      onDismiss: (e) => (e.type !== "keydown" && inChain(e.target) ? m.hide() : m.closeAll()),
      exclude: () => [m.trigger()],
      outsideFocus: true,
    });
    focusIn(m);
    return () => {
      unlayer();
      if (parent?.sub === m) parent.sub = undefined;
      m.setContent(undefined);
      if (parent) return;
      // Give focus back to the trigger, unless it went somewhere else (a dialog an item opened, the next menubar menu).
      const active = document.activeElement;
      const had = !active || active === document.body || content.contains(active);
      if (had) queueMicrotask(() => {
        const now = document.activeElement;
        // Another menu opened in its place (the next menubar menu) and takes focus itself.
        if (document.querySelector('[role="menu"]')) return;
        if (!now || now === document.body || !now.isConnected) m.trigger()?.focus({ preventScroll: true });
      });
    };
  });
  let typed = "";
  let typedAt = 0;
  const onKeyDown = (e: KeyboardEvent) => {
    const content = e.currentTarget as HTMLElement;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const items = itemsOf(content);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const go = (i: number | undefined) => { e.preventDefault(); if (i !== undefined) items[i]?.focus({ preventScroll: true }); };
    const forward = m.o.dir() === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowDown") go(at < 0 ? 0 : (at + 1) % items.length);
    else if (e.key === "ArrowUp") go(at < 0 ? items.length - 1 : (at - 1 + items.length) % items.length);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Tab") e.preventDefault();
    else if (e.key === back && m.o.parent) { e.preventDefault(); m.hide(); m.trigger()?.focus({ preventScroll: true }); }
    else if ((e.key === back || e.key === forward) && m.o.bar) { e.preventDefault(); m.o.bar.move(m, e.key === forward ? 1 : -1); }
    else if (e.key.length === 1 && e.key !== " ") {
      // Typeahead: jump to the next item whose text starts with what was typed in the last half second.
      typed = Date.now() - typedAt > 500 ? e.key : typed + e.key;
      typedAt = Date.now();
      const text = (i: HTMLElement) => (i.dataset.text ?? i.textContent ?? "").trim().toLowerCase();
      const order = [...items.slice(at + 1), ...items.slice(0, at + 1)];
      const match = order.find((i) => text(i).startsWith(typed.toLowerCase())) ?? (typed.length > 1 ? undefined : order.find((i) => text(i).startsWith(e.key.toLowerCase())));
      match?.focus({ preventScroll: true });
    }
  };
  return (
    <MenuContext value={m}>
      <div
        ref={setEl}
        id={m.id}
        role="menu"
        tabindex={-1}
        aria-labelledby={m.triggerId}
        dir={props.dir}
        class={props.class}
        data-expanded=""
        onKeyDown={onKeyDown}
        onPointerMove={(e) => {
          if (e.clientX !== m.pointerX) m.pointerRight = e.clientX > m.pointerX;
          m.pointerX = e.clientX;
        }}
      >
        {props.children}
      </div>
    </MenuContext>
  );
}

export interface MenuItemProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onSelect" | "role" | "ref"> {
  onSelect?: () => void;
  disabled?: boolean;
  /** Close every menu after selecting (default true; checkbox and radio items stay open). */
  closeOnSelect?: boolean;
  role?: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  checked?: boolean;
  /** Render a link. */
  href?: string;
}

/** The pointer is heading from this menu toward its open submenu: leave the submenu open. */
function towardSub(m: MenuState, item: HTMLElement) {
  const sub = m.sub?.content();
  if (!sub || m.sub!.trigger() === item) return false;
  const r = sub.getBoundingClientRect();
  return m.pointerRight === r.left >= m.pointerX;
}

export function MenuItem(props: MenuItemProps) {
  const m = useMenu();
  const rest = omit(props, "onSelect", "disabled", "closeOnSelect", "role", "checked", "href", "children");
  const attrs = () => ({
    role: props.role ?? "menuitem",
    tabindex: -1,
    "aria-disabled": props.disabled === true ? ("true" as const) : undefined,
    "data-disabled": props.disabled === true ? "" : undefined,
    "aria-checked": props.role && props.role !== "menuitem" ? (props.checked === true ? ("true" as const) : ("false" as const)) : undefined,
    "data-checked": props.checked === true ? "" : undefined,
  });
  const handlers = {
    "data-menu-item": "",
    onPointerMove: (e: PointerEvent) => {
      const item = e.currentTarget as HTMLElement;
      if (e.pointerType !== "mouse" || document.activeElement === item || towardSub(m, item)) return;
      if (props.disabled === true) m.content()?.focus({ preventScroll: true });
      else item.focus({ preventScroll: true });
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse" && document.activeElement === e.currentTarget && !m.sub) m.content()?.focus({ preventScroll: true });
    },
    onFocus: (e: FocusEvent) => (e.currentTarget as HTMLElement).setAttribute("data-highlighted", ""),
    onBlur: (e: FocusEvent) => (e.currentTarget as HTMLElement).removeAttribute("data-highlighted"),
    onClick: (e: MouseEvent) => {
      if (props.disabled === true) { e.preventDefault(); return; }
      props.onSelect?.();
      if (props.closeOnSelect ?? (props.role ?? "menuitem") === "menuitem") m.closeAll();
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).click();
    },
  };
  return props.href
    ? <a href={props.href} {...rest} {...attrs()} {...handlers}>{props.children}</a>
    : <div {...rest} {...attrs()} {...handlers}>{props.children}</div>;
}

/** A labelled `role="group"` of items. */
export function MenuGroup(props: { label?: JSX.Element; class?: string; labelClass?: string; children?: JSX.Element }) {
  const id = `ds-menu-group-${createUniqueId()}`;
  return (
    <div role="group" class={props.class} aria-labelledby={props.label !== undefined ? id : undefined}>
      {props.label !== undefined && <div id={id} class={props.labelClass ?? "ds-menu__group-label"}>{props.label}</div>}
      {props.children}
    </div>
  );
}

/** An item that opens `sub`, a submenu (created with `parent` set to the menu this item is in). */
export function SubMenuTrigger(props: { sub: MenuState; class?: Class; disabled?: boolean; children?: JSX.Element }) {
  const m = useMenu();
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return (
    <div
      ref={props.sub.setTrigger}
      id={props.sub.triggerId}
      role="menuitem"
      tabindex={-1}
      class={props.class}
      aria-haspopup="true"
      {...props.sub.dataset()}
      aria-disabled={props.disabled === true ? "true" : undefined}
      data-disabled={props.disabled === true ? "" : undefined}
      data-menu-item=""
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || props.disabled === true) return;
        if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true });
        if (!props.sub.open() && !timer) timer = setTimeout(() => { timer = undefined; props.sub.show("none"); }, 100);
      }}
      onPointerLeave={() => { clearTimeout(timer); timer = undefined; }}
      onFocus={(e) => e.currentTarget.setAttribute("data-highlighted", "")}
      onBlur={(e) => e.currentTarget.removeAttribute("data-highlighted")}
      onClick={() => { if (props.disabled !== true) props.sub.show("first"); }}
      onKeyDown={(e) => {
        if (props.disabled === true || ![m.o.dir() === "rtl" ? "ArrowLeft" : "ArrowRight", "Enter", " "].includes(e.key)) return;
        e.preventDefault();
        props.sub.show("first");
      }}
    >
      {props.children}
    </div>
  );
}
