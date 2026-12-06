import "./Sidebar.css";
import { createContext, createSignal, onCleanup, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { panelLeft } from "../icons/glyphs";
import { callHandler } from "./callHandler";
import { Separator } from "./Separator";
import { useControllable } from "./useControllable";

interface SidebarContextValue {
  open: () => boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
}
const SidebarContext = /* @__PURE__ */ createContext<SidebarContextValue>();

/** Access the sidebar open state. Must be used inside a SidebarProvider. */
export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within a SidebarProvider");
  return ctx;
}

export interface SidebarProviderProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial state when uncontrolled. Default true (a provider 640px wide or narrower closes it). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Ctrl/Cmd+B toggles the sidebar. Set false to disable. */
  shortcut?: boolean;
}

const NARROW_PX = 640;

export function SidebarProvider(props: SidebarProviderProps) {
  const rest = omit(props, "open", "defaultOpen", "onOpenChange", "shortcut", "class", "children");
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, (v) => props.onOpenChange?.(v));
  let root: HTMLDivElement | undefined;
  /**
   * Opens or closes; closing an off-canvas sidebar that has focus (Escape, Ctrl+B, a toggle inside it) gives focus to
   * a toggle outside it, as the sidebar turns inert and would drop focus to the top of the page.
   */
  const set = (v: boolean) => {
    const panel = v ? null : document.activeElement?.closest(".ds-sidebar[data-collapsible=offcanvas]");
    setOpen(v);
    if (panel && root?.contains(panel)) [...root.querySelectorAll<HTMLElement>(".ds-sidebar__trigger")].find((t) => !panel.contains(t))?.focus();
  };
  const toggle = () => set(!open());
  // At or below NARROW_PX the sidebar becomes an overlay (see Sidebar.css) with a scrim while open: crossing it closes
  // the sidebar on the way down and opens it on the way up.
  const [narrow, setNarrow] = createSignal(false);
  const measure = (el: HTMLElement) => {
    const w = el.getBoundingClientRect().width;
    if (!w) return;
    const next = w <= NARROW_PX;
    if (next !== narrow()) { setNarrow(next); setOpen(!next); }
  };
  let ro: ResizeObserver | undefined;
  onCleanup(() => ro?.disconnect());
  const onEscape = (e: KeyboardEvent) => { if (e.key === "Escape" && narrow() && open()) set(false); };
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
      <div {...rest} class={["ds-sidebar-provider", props.class]} data-state={open() ? "expanded" : "collapsed"} data-narrow={narrow() ? "" : undefined}
        ref={(el: HTMLDivElement) => { root = el; if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(() => measure(el)); ro.observe(el); } }}>
        {props.children}
        {narrow() && open() && <div class="ds-sidebar-provider__scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
      </div>
    </SidebarContext>
  );
}

export interface SidebarProps extends JSX.HTMLAttributes<HTMLElement> {
  side?: "left" | "right";
  /** "offcanvas" slides away, "icon" shrinks to icons, "none" is always expanded. Default "offcanvas". */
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
      class={["ds-sidebar", `ds-sidebar--${side()}`, props.class]}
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
  return <div {...rest} class={["ds-sidebar__header", props.class]} />;
}
export function SidebarContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ds-sidebar__content", props.class]} />;
}
export function SidebarFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ds-sidebar__footer", props.class]} />;
}
export function SidebarGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div role="group" {...rest} class={["ds-sidebar__group", props.class]} />;
}
export function SidebarGroupLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ds-sidebar__group-label", props.class]} />;
}
export function SidebarMenu(props: JSX.HTMLAttributes<HTMLUListElement>) {
  const rest = omit(props, "class");
  return <ul {...rest} class={["ds-sidebar__menu", props.class]} />;
}
export function SidebarMenuItem(props: JSX.HTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class");
  return <li {...rest} class={["ds-sidebar__menu-item", props.class]} />;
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
  const cls = () => ["ds-sidebar__button", props.class];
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
      class={["ds-sidebar__trigger", props.class]}
      aria-expanded={open() ? "true" : "false"}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) toggle(); }}
    >
      {props.children ?? <Icon name="panel-left" fallback={panelLeft} size="sm" class="ds-icon--mirror-rtl" />}
    </button>
  );
}

export function SidebarInset(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return <main {...rest} class={["ds-sidebar__inset", props.class]} />;
}

export function SidebarSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <Separator {...rest} class={["ds-sidebar__separator", props.class]} />;
}
