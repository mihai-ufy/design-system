import { Menubar as KMenubar } from "@kobalte/core/menubar";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Menu.css";
import "./Menubar.css";
import { RtlLocale, useOverlayDir } from "./overlayDir";

const cx = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);

export interface MenubarProps {
  children?: JSX.Element;
  class?: string;
  "aria-label"?: string;
  /** Close menus when focus leaves / hover opens sibling menus. Defaults follow Kobalte. */
  loop?: boolean;
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string | undefined | null) => void;
}

/** Horizontal desktop-style menu bar built on Kobalte's Menubar. Compose with MenubarMenu, MenubarTrigger, MenubarContent, ... */
export function Menubar(props: MenubarProps) {
  const rest = omit(props, "class", "children");
  const dir = useOverlayDir();
  return <RtlLocale><KMenubar {...rest} dir={dir()} class={cx("ds-menubar", props.class)}>{props.children}</KMenubar></RtlLocale>;
}

export interface MenubarMenuProps {
  /** Unique value within the menubar (auto-generated when omitted). */
  value?: string;
  children?: JSX.Element;
}
export function MenubarMenu(props: MenubarMenuProps) {
  return <KMenubar.Menu value={props.value} gutter={4}>{props.children}</KMenubar.Menu>;
}

interface ClassChildren { class?: string; children?: JSX.Element; disabled?: boolean }

export function MenubarTrigger(props: ClassChildren) {
  const rest = omit(props, "class", "children");
  return <KMenubar.Trigger {...rest} class={cx("ds-menubar__trigger", props.class)}>{props.children}</KMenubar.Trigger>;
}

export function MenubarContent(props: ClassChildren) {
  const dir = useOverlayDir();
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.Portal>
      <KMenubar.Content {...rest} dir={dir()} class={cx("ds-menu ds-menubar__content", props.class)}>{props.children}</KMenubar.Content>
    </KMenubar.Portal>
  );
}

export interface MenubarItemProps extends ClassChildren {
  onSelect?: () => void;
  /** Start padding to align with items that have indicators. */
  inset?: boolean;
  danger?: boolean;
}
export function MenubarItem(props: MenubarItemProps) {
  const rest = omit(props, "class", "children", "inset", "danger");
  return (
    <KMenubar.Item
      {...rest}
      class={cx(`ds-menu__item${props.danger ? " ds-menu__item--danger" : ""}${props.inset ? " ds-menubar__item--inset" : ""}`, props.class)}
    >
      {props.children}
    </KMenubar.Item>
  );
}

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>
);
const Dot = () => <svg viewBox="0 0 16 16" width="8" height="8" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg>;

export interface MenubarCheckboxItemProps extends ClassChildren {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}
export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.CheckboxItem {...rest} class={cx("ds-menu__item ds-menubar__check-item", props.class)}>
      <span class="ds-menubar__indicator">
        <KMenubar.ItemIndicator><Check /></KMenubar.ItemIndicator>
      </span>
      {props.children}
    </KMenubar.CheckboxItem>
  );
}

export interface MenubarRadioGroupProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  children?: JSX.Element;
  class?: string;
}
export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  const rest = omit(props, "class", "children");
  return <KMenubar.RadioGroup {...rest} class={cx("ds-menubar__radio-group", props.class)}>{props.children}</KMenubar.RadioGroup>;
}

export interface MenubarRadioItemProps extends ClassChildren { value: string }
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.RadioItem {...rest} class={cx("ds-menu__item ds-menubar__check-item", props.class)}>
      <span class="ds-menubar__indicator">
        <KMenubar.ItemIndicator><Dot /></KMenubar.ItemIndicator>
      </span>
      {props.children}
    </KMenubar.RadioItem>
  );
}

export function MenubarSeparator(props: { class?: string }) {
  return <KMenubar.Separator class={cx("ds-menu__separator", props.class)} />;
}

/** Non-interactive heading inside a menu. */
export function MenubarLabel(props: { class?: string; inset?: boolean; children?: JSX.Element }) {
  return (
    <div class={cx(`ds-menu__group-label${props.inset ? " ds-menubar__item--inset" : ""}`, props.class)}>{props.children}</div>
  );
}

/** Keyboard shortcut hint, right-aligned inside an item. */
export function MenubarShortcut(props: { class?: string; children?: JSX.Element }) {
  return <kbd class={cx("ds-menu__shortcut ds-menubar__shortcut", props.class)}>{props.children}</kbd>;
}

export interface MenubarSubProps { children?: JSX.Element; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }
export function MenubarSub(props: MenubarSubProps) {
  return <KMenubar.Sub {...props} gutter={4} shift={-4}>{props.children}</KMenubar.Sub>;
}

export function MenubarSubTrigger(props: ClassChildren & { inset?: boolean }) {
  const rest = omit(props, "class", "children", "inset");
  return (
    <KMenubar.SubTrigger {...rest} class={cx(`ds-menu__item ds-menubar__sub-trigger${props.inset ? " ds-menubar__item--inset" : ""}`, props.class)}>
      <span class="ds-menu__label">{props.children}</span>
      <svg class="ds-menubar__chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
    </KMenubar.SubTrigger>
  );
}

export function MenubarSubContent(props: ClassChildren) {
  const dir = useOverlayDir();
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.Portal>
      <KMenubar.SubContent {...rest} dir={dir()} class={cx("ds-menu ds-menubar__content", props.class)}>{props.children}</KMenubar.SubContent>
    </KMenubar.Portal>
  );
}
