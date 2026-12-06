import { createContext, createSignal, createUniqueId, omit, onCleanup, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Menu.css";
import "./Menubar.css";
import { Icon } from "../icons/Icon";
import { check, chevronRight } from "../icons/glyphs";
import { createMenu, MenuContent, MenuItem, SubMenuTrigger, useMenu, type MenuState } from "./menuBase";
import { useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";
import { useControllable } from "./useControllable";

export interface MenubarProps {
  /** MenubarMenu elements. */
  children?: JSX.Element;
  /** Extra class on the root div. */
  class?: string;
  /** Names the menubar. */
  "aria-label"?: string;
  /** The arrow keys wrap from the last menu to the first and back; false stops them at the ends. Default true. */
  loop?: boolean;
  /** Value of the open menu (controlled); null closes every menu. */
  value?: string | null;
  /** Menu open at mount when uncontrolled; it takes focus. */
  defaultValue?: string;
  /** Called with a menu's value when it opens and with null when every menu closes. */
  onValueChange?: (value: string | undefined | null) => void;
}

interface Bar {
  value: () => string | null | undefined;
  setValue: (v: string | null) => void;
  /** Menus in order, by value. */
  menus: { key: string; menu: MenuState }[];
  /** The trigger that is the menubar's tab stop. */
  current: () => string | undefined;
  setCurrent: (key: string) => void;
  move: (from: MenuState, step: 1 | -1, open: boolean) => void;
}
const BarContext = createContext<Bar>();
const MenuKey = createContext<{ key: string; menu: MenuState }>();

/**
 * Horizontal desktop-style menu bar (in-house, ./menuBase): a `role="menubar"` div of MenubarMenu triggers with one
 * tab stop (the trigger last focused, the first at mount). Compose with MenubarMenu, MenubarTrigger, MenubarContent, ...
 */
export function Menubar(props: MenubarProps) {
  const dir = useOverlayDir();
  const [value, setValue] = useControllable<string | null | undefined>(() => props.value, props.defaultValue ?? null, (v) => props.onValueChange?.(v));
  const [current, setCurrent] = createSignal<string | undefined>(undefined);
  const bar: Bar = {
    value,
    setValue,
    menus: [],
    current: () => current() ?? bar.menus[0]?.key,
    setCurrent,
    move(from, step, open) {
      const at = bar.menus.findIndex((x) => x.menu === from);
      let next = at + step;
      if (next < 0 || next >= bar.menus.length) {
        if (props.loop === false) return;
        next = (next + bar.menus.length) % bar.menus.length;
      }
      const target = bar.menus[next];
      setCurrent(target.key);
      if (open) { target.menu.focus = "first"; setValue(target.key); }
      else target.menu.trigger()?.focus();
    },
  };
  return (
    <BarContext value={bar}>
      <div role="menubar" aria-label={props["aria-label"]} dir={dir()} class={["ds-menubar", props.class]}>{props.children}</div>
    </BarContext>
  );
}

export interface MenubarMenuProps {
  /** Unique value within the menubar, for Menubar's value (auto-generated when omitted). */
  value?: string;
  /** A MenubarTrigger and its MenubarContent. */
  children?: JSX.Element;
}
/** One top-level menu; its content opens below the trigger. */
export function MenubarMenu(props: MenubarMenuProps) {
  const bar = useContext(BarContext)!;
  const dir = useOverlayDir();
  const key = props.value ?? `menu-${createUniqueId()}`;
  const menu = createMenu({
    open: () => bar.value() === key,
    onOpenChange: (v) => bar.setValue(v ? key : null),
    placement: () => (dir() === "rtl" ? "bottom-end" : "bottom-start"),
    dir,
    bar: { move: (from, step) => bar.move(from, step, true) },
  });
  const entry = { key, menu };
  bar.menus.push(entry);
  onCleanup(() => bar.menus.splice(bar.menus.indexOf(entry), 1));
  return <MenuKey value={entry}>{props.children}</MenuKey>;
}

interface ClassChildren { class?: string; children?: JSX.Element; disabled?: boolean }

/**
 * The menu's button in the bar (`role="menuitem"`, `aria-haspopup`, `aria-expanded`). A press toggles the menu with
 * focus on the menu itself; Enter, Space and ArrowDown open it on the first item, ArrowUp on the last; Left/Right move
 * to the previous/next trigger, Home/End to the first/last. While another menu is open, hovering it opens its menu.
 */
export function MenubarTrigger(props: ClassChildren) {
  const bar = useContext(BarContext)!;
  const { key, menu } = useContext(MenuKey)!;
  const dir = useOverlayDir();
  let pointer = "";
  const toggle = () => { bar.setCurrent(key); menu.open() ? menu.hide() : menu.show("content"); };
  return (
    <button
      type="button"
      ref={menu.setTrigger}
      id={menu.triggerId}
      role="menuitem"
      aria-haspopup="true"
      {...menu.dataset()}
      tabindex={bar.current() === key ? 0 : -1}
      disabled={props.disabled}
      data-disabled={props.disabled ? "" : undefined}
      class={["ds-menubar__trigger", props.class]}
      onPointerDown={(e) => { pointer = e.pointerType; if (!props.disabled && e.pointerType !== "touch" && e.button === 0 && !e.ctrlKey) toggle(); }}
      onClick={() => { if (pointer === "touch" && !props.disabled) toggle(); pointer = ""; }}
      // Another menu is open: hovering this trigger switches to its menu.
      onPointerEnter={(e) => { if (e.pointerType === "mouse" && !props.disabled && bar.value() != null && !menu.open()) { bar.setCurrent(key); menu.show("content"); } }}
      onFocus={() => bar.setCurrent(key)}
      onKeyDown={(e) => {
        if (props.disabled) return;
        const next = dir() === "rtl" ? "ArrowLeft" : "ArrowRight";
        const prev = next === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        if (e.key === next || e.key === prev) bar.move(menu, e.key === next ? 1 : -1, menu.open());
        else if (e.key === "Home" || e.key === "End") { const t = bar.menus[e.key === "Home" ? 0 : bar.menus.length - 1]; bar.setCurrent(t.key); t.menu.trigger()?.focus(); }
        else if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) menu.show(e.key === "ArrowUp" ? "last" : "first");
        else return;
        e.preventDefault();
      }}
    >
      {props.children}
    </button>
  );
}

/** The portaled `role="menu"` panel, named by its trigger. */
export function MenubarContent(props: ClassChildren) {
  const { menu } = useContext(MenuKey)!;
  const dir = useOverlayDir();
  return <MenuContent menu={menu} dir={dir()} class={["ds-menu ds-menubar__content", props.class]}>{props.children}</MenuContent>;
}

export interface MenubarItemProps extends ClassChildren {
  /** Called on click, Enter or Space; then every menu closes. */
  onSelect?: () => void;
  /** Start padding that lines the text up with checkbox and radio items. Default false. */
  inset?: boolean;
  /** Danger text color. Default false. */
  danger?: boolean;
}
export function MenubarItem(props: MenubarItemProps) {
  const rest = omit(props, "class", "children", "inset", "danger");
  return (
    <MenuItem {...rest} class={["ds-menu__item", props.danger && "ds-menu__item--danger", props.inset && "ds-menubar__item--inset", props.class]}>
      {props.children}
    </MenuItem>
  );
}

/** Radio indicator: a filled dot, not a semantic icon, so it stays drawn here. */
const Dot = () => <svg viewBox="0 0 16 16" width="8" height="8" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg>;

export interface MenubarCheckboxItemProps extends ClassChildren {
  /** Checked state (controlled). */
  checked?: boolean;
  /** Initial state when uncontrolled. Default false. */
  defaultChecked?: boolean;
  /** Called with the new state; selecting the item toggles it and leaves the menu open. */
  onChange?: (checked: boolean) => void;
}
export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  const [checked, setChecked] = useControllable(() => props.checked, props.defaultChecked ?? false, (v) => props.onChange?.(v));
  return (
    <MenuItem role="menuitemcheckbox" checked={checked()} disabled={props.disabled} onSelect={() => setChecked(!checked())} class={["ds-menu__item ds-menubar__check-item", props.class]}>
      <span class="ds-menubar__indicator">
        <Show when={checked()}><Icon name="check" fallback={check} size="xs" /></Show>
      </span>
      {props.children}
    </MenuItem>
  );
}

export interface MenubarRadioGroupProps {
  /** Value of the checked item (controlled). */
  value?: string;
  /** Initially checked value when uncontrolled; none when omitted. */
  defaultValue?: string;
  /** Called with the chosen item's value, also when it is already checked; the menu stays open. */
  onChange?: (value: string) => void;
  /** MenubarRadioItem elements. */
  children?: JSX.Element;
  /** Extra class on the `role="group"` div. */
  class?: string;
}
const RadioContext = createContext<{ value: () => string | undefined; set: (v: string) => void }>();
export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  const [value, set] = useControllable<string | undefined>(() => props.value, props.defaultValue, (v) => props.onChange?.(v!));
  return (
    <RadioContext value={{ value, set }}>
      <div role="group" class={["ds-menubar__radio-group", props.class]}>{props.children}</div>
    </RadioContext>
  );
}

export interface MenubarRadioItemProps extends ClassChildren { value: string }
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  const group = useContext(RadioContext)!;
  const checked = () => group.value() === props.value;
  return (
    <MenuItem role="menuitemradio" checked={checked()} disabled={props.disabled} onSelect={() => group.set(props.value)} class={["ds-menu__item ds-menubar__check-item", props.class]}>
      <span class="ds-menubar__indicator">
        <Show when={checked()}><Dot /></Show>
      </span>
      {props.children}
    </MenuItem>
  );
}

export function MenubarSeparator(props: { class?: string }) {
  return <hr class={["ds-menu__separator", props.class]} />;
}

/** Non-interactive heading inside a menu; it doesn't name the items or group after it. */
export function MenubarLabel(props: { class?: string; inset?: boolean; children?: JSX.Element }) {
  return (
    <div class={["ds-menu__group-label", props.inset && "ds-menubar__item--inset", props.class]}>{props.children}</div>
  );
}

/** Keyboard shortcut hint (a `<kbd>`, not a key binding), pushed to the item's end. */
export function MenubarShortcut(props: { class?: string; children?: JSX.Element }) {
  return <kbd class={["ds-menu__shortcut ds-menubar__shortcut", props.class]}>{props.children}</kbd>;
}

export interface MenubarSubProps {
  /** A MenubarSubTrigger and its MenubarSubContent. */
  children?: JSX.Element;
  /** Open state (controlled). */
  open?: boolean;
  /** Initial state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
const SubContext = createContext<MenuState>();
export function MenubarSub(props: MenubarSubProps) {
  const parent = useMenu();
  const dir = useOverlayDir();
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, (v) => props.onOpenChange?.(v));
  const sub = createMenu({
    open,
    onOpenChange: setOpen,
    parent,
    placement: () => (dir() === "rtl" ? "left-start" : "right-start") as Placement,
    dir,
    gutter: 4,
    alignOffset: -4,
  });
  return <SubContext value={sub}>{props.children}</SubContext>;
}

/**
 * Item that opens the submenu, to its right (left in RTL): on hover after 100 ms, or on click, Enter, Space or the
 * arrow toward it with focus on the first item. The arrow back closes the submenu and refocuses this item.
 */
export function MenubarSubTrigger(props: ClassChildren & { inset?: boolean }) {
  const sub = useContext(SubContext)!;
  return (
    <SubMenuTrigger sub={sub} disabled={props.disabled} class={["ds-menu__item ds-menubar__sub-trigger", props.inset && "ds-menubar__item--inset", props.class]}>
      <span class="ds-menu__label">{props.children}</span>
      <Icon name="chevron-right" fallback={chevronRight} size="xs" class="ds-menubar__chevron" />
    </SubMenuTrigger>
  );
}

export function MenubarSubContent(props: ClassChildren) {
  const sub = useContext(SubContext)!;
  const dir = useOverlayDir();
  return <MenuContent menu={sub} dir={dir()} class={["ds-menu ds-menubar__content", props.class]}>{props.children}</MenuContent>;
}
