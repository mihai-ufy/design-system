import "./Sidebar.css";
import { createContext, createSignal, onCleanup, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { Separator } from "./Separator";
import { useControllable } from "./useControllable";

interface SidebarContextValue {
  open: () => boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
}
const SidebarContext = createContext<SidebarContextValue>();

/** Access the sidebar open state. Must be used inside a SidebarProvider. */
export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within a SidebarProvider");
  return ctx;
}

const cx = (base: string, extra?: unknown) => `${base} ${typeof extra === "string" ? extra : ""}`.trim();

export interface SidebarProviderProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Ctrl/Cmd+B toggles the sidebar. Set false to disable. */
  shortcut?: boolean;
}

const NARROW_PX = 640;

export function SidebarProvider(props: SidebarProviderProps) {
  const rest = omit(props, "open", "defaultOpen", "onOpenChange", "shortcut", "class", "children");
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, (v) => props.onOpenChange?.(v));
  const toggle = () => setOpen(!open());
  // Below this provider width the sidebar becomes an overlay (see Sidebar.css): start it closed, add a scrim.
  const [narrow, setNarrow] = createSignal(false);
  const measure = (el: HTMLElement) => {
    const w = el.getBoundingClientRect().width;
    if (!w) return;
    const next = w <= NARROW_PX;
    if (next !== narrow()) { setNarrow(next); setOpen(!next); }
  };
  let observer: ResizeObserver | undefined;
  onCleanup(() => observer?.disconnect());
  const onEscape = (e: KeyboardEvent) => { if (e.key === "Escape" && narrow() && open()) setOpen(false); };
  document.addEventListener("keydown", onEscape);
  onCleanup(() => document.removeEventListener("keydown", onEscape));

  if (props.shortcut !== false) {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggle();
      }
    };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  }

  return (
    <SidebarContext value={{ open, setOpen, toggle }}>
      <div {...rest} class={cx("ds-sidebar-provider", props.class)} data-state={open() ? "expanded" : "collapsed"} data-narrow={narrow() ? "" : undefined}
        ref={(el: HTMLDivElement) => { if (typeof ResizeObserver !== "undefined") { observer = new ResizeObserver(() => measure(el)); observer.observe(el); } }}>
        {props.children}
        {narrow() && open() && <div class="ds-sidebar-provider__scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
      </div>
    </SidebarContext>
  );
}

export interface SidebarProps extends JSX.HTMLAttributes<HTMLElement> {
  side?: "left" | "right";
  /** "offcanvas" slides away, "icon" shrinks to icons, "none" is always expanded. */
  collapsible?: "offcanvas" | "icon" | "none";
}

export function Sidebar(props: SidebarProps) {
  const rest = omit(props, "side", "collapsible", "class", "children", "aria-label");
  const { open } = useSidebar();
  const side = () => props.side ?? "left";
  const collapsible = () => props.collapsible ?? "offcanvas";
  const collapsed = () => collapsible() !== "none" && !open();
  return (
    <nav
      aria-label={props["aria-label"] ?? "Sidebar"}
      {...rest}
      class={cx(`ds-sidebar ds-sidebar--${side()}`, props.class)}
      data-side={side()}
      data-collapsible={collapsible()}
      data-state={collapsed() ? "collapsed" : "expanded"}
      inert={collapsed() && collapsible() === "offcanvas" ? true : undefined}
    >
      <div class="ds-sidebar__inner">{props.children}</div>
    </nav>
  );
}

export function SidebarHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={cx("ds-sidebar__header", props.class)} />;
}
export function SidebarContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={cx("ds-sidebar__content", props.class)} />;
}
export function SidebarFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={cx("ds-sidebar__footer", props.class)} />;
}
export function SidebarGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div role="group" {...rest} class={cx("ds-sidebar__group", props.class)} />;
}
export function SidebarGroupLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={cx("ds-sidebar__group-label", props.class)} />;
}
export function SidebarMenu(props: JSX.HTMLAttributes<HTMLUListElement>) {
  const rest = omit(props, "class");
  return <ul {...rest} class={cx("ds-sidebar__menu", props.class)} />;
}
export function SidebarMenuItem(props: JSX.HTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class");
  return <li {...rest} class={cx("ds-sidebar__menu-item", props.class)} />;
}

export interface SidebarMenuButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  /** Leading icon; stays visible when the sidebar collapses to icons. */
  icon?: JSX.Element;
  /** Renders an anchor instead of a button when set. */
  href?: string;
}

export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const rest = omit(props, "isActive", "icon", "href", "class", "children", "type");
  const content = () => (
    <>
      {props.icon && <span class="ds-sidebar__icon" aria-hidden="true">{props.icon}</span>}
      <span class="ds-sidebar__label">{props.children}</span>
    </>
  );
  const cls = () => cx("ds-sidebar__button", props.class);
  return props.href !== undefined ? (
    <a
      {...(rest as JSX.HTMLAttributes<HTMLAnchorElement>)}
      href={props.href}
      class={cls()}
      data-active={props.isActive ? "true" : undefined}
      aria-current={props.isActive ? "page" : undefined}
    >{content()}</a>
  ) : (
    <button
      {...rest}
      type="button"
      class={cls()}
      data-active={props.isActive ? "true" : undefined}
      aria-current={props.isActive ? "page" : undefined}
    >{content()}</button>
  );
}

export function SidebarTrigger(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const rest = omit(props, "class", "children", "onClick", "type");
  const { open, toggle } = useSidebar();
  return (
    <button
      aria-label="Toggle sidebar"
      {...rest}
      type="button"
      class={cx("ds-sidebar__trigger", props.class)}
      aria-expanded={open() ? "true" : "false"}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) toggle(); }}
    >
      {props.children ?? (
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <rect x="2" y="3" width="12" height="10" rx="1.5" /><path d="M6 3v10" />
        </svg>
      )}
    </button>
  );
}

export function SidebarInset(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return <main {...rest} class={cx("ds-sidebar__inset", props.class)} />;
}

export function SidebarSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <Separator {...rest} class={cx("ds-sidebar__separator", props.class)} />;
}
