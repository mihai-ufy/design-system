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
/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw under a class nothing styles. */
const oneOf = <T extends readonly string[]>(list: T, value: string | undefined, fallback: T[number]): T[number] =>
  (list as readonly string[]).includes(value ?? "") ? (value as T[number]) : fallback;

/** A non-blank string as given, or undefined: a blank or non-string name reads as the default. */
const usableText = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a menu button never draws a dead or scriptable link.
 * As in Card, ContextCard and Item.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** Content that draws something: blank text, an empty array of blank text, or no content at all draws nothing. As in Card. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

const SidebarContext = /* @__PURE__ */ createContext<SidebarContextValue>();

/** Access the sidebar open state. Must be used inside a SidebarProvider. */
export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within a SidebarProvider");
  return ctx;
}

export interface SidebarProviderProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Controlled open state. Only boolean `true` opens; a non-boolean value reads as closed. */
  open?: boolean;
  /** Initial state when uncontrolled. Default true (a provider 640px wide or narrower closes it). Only boolean `false` closes it. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Ctrl/Cmd+B toggles the sidebar. Set false to disable. */
  shortcut?: boolean;
}

const NARROW_PX = 640;

export function SidebarProvider(props: SidebarProviderProps) {
  const rest = omit(props, "open", "defaultOpen", "onOpenChange", "shortcut", "class", "children");
  // Only booleans count (as in Collapse): a non-boolean open reads as closed, a non-boolean defaultOpen as the
  // default (open), so "false"/0 do not flip the sidebar on a truthy/falsy guess.
  const [open, setOpen] = useControllable(
    () => (props.open === undefined ? undefined : props.open === true),
    props.defaultOpen !== false,
    (v) => props.onOpenChange?.(v));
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
    if (next !== narrow()) { setNarrow(next); set(!next); }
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
    <SidebarContext value={{ open, setOpen: set, toggle }}>
      <div {...rest} class={["ds-sidebar-provider", props.class]} data-state={open() ? "expanded" : "collapsed"} data-narrow={narrow() ? "" : undefined}
        ref={(el: HTMLDivElement) => { root = el; if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(() => measure(el)); ro.observe(el); } }}>
        {props.children}
        {narrow() && open() && <div class="ds-sidebar-provider__scrim" aria-hidden="true" onClick={() => set(false)} />}
      </div>
    </SidebarContext>
  );
}

export interface SidebarProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Which edge the sidebar sits on. An unknown value reads as `"left"`. */
  side?: "left" | "right";
  /** "offcanvas" slides away, "icon" shrinks to icons, "none" is always expanded. Default "offcanvas". An unknown value reads as `"offcanvas"`. */
  collapsible?: "offcanvas" | "icon" | "none";
}

export function Sidebar(props: SidebarProps) {
  const rest = omit(props, "side", "collapsible", "class", "children", "aria-label");
  const { open } = useSidebar();
  const side = () => oneOf(["left", "right"] as const, props.side, "left");
  const collapsible = () => oneOf(["offcanvas", "icon", "none"] as const, props.collapsible, "offcanvas");
  const collapsed = () => collapsible() !== "none" && !open();
  return (
    <nav
      aria-label={usableText(props["aria-label"]) ?? "Sidebar"}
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
  /** Only boolean `true` marks the current page. */
  isActive?: boolean;
  /** Leading icon; stays visible when the sidebar collapses to icons. */
  icon?: JSX.Element;
  /** Renders an anchor instead of a button when set. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href renders a button. */
  href?: string;
  target?: string;
  rel?: string;
}

export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const rest = omit(props, "isActive", "icon", "href", "target", "rel", "aria-label", "class", "children", "type");
  // A blank or dangerous href draws a button, not a dead or scriptable anchor; a disabled link draws a disabled
  // button (a `disabled` attribute on an <a> does nothing). Only boolean `true` is active or disabled.
  const href = () => safeHref(props.href);
  const isDisabled = () => props.disabled === true;
  const isLink = () => href() !== undefined && !isDisabled();
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const rel = () => (typeof props.rel === "string" && props.rel.trim() ? props.rel : target() === "_blank" ? "noopener noreferrer" : undefined);
  const ariaLabel = usableText(props["aria-label"]);
  const content = () => (
    <>
      {props.icon && <span class="ds-sidebar__icon" aria-hidden="true">{props.icon}</span>}
      <span class="ds-sidebar__label">{props.children}</span>
    </>
  );
  const cls = () => ["ds-sidebar__button", props.class];
  const active = () => props.isActive === true ? { "data-active": "true" as const, "aria-current": "page" as const } : {};
  // No icon and no usable label would draw an unnamed control; an icon alone is a legitimate (titled) item.
  if (!props.icon && !hasContent(props.children)) return null;
  return isLink() ? (
    <a
      {...(rest as JSX.HTMLAttributes<HTMLAnchorElement>)}
      href={href()}
      target={target()}
      rel={rel()}
      aria-label={ariaLabel}
      class={cls()}
      {...active()}
    >{content()}</a>
  ) : (
    <button
      {...rest}
      type="button"
      class={cls()}
      aria-label={ariaLabel}
      disabled={isDisabled() || undefined}
      {...active()}
    >{content()}</button>
  );
}

export function SidebarTrigger(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const rest = omit(props, "class", "children", "onClick", "type", "aria-label");
  const { open, toggle } = useSidebar();
  // A blank label reads as the default; blank children read as the icon, so the toggle is never unnamed.
  const kids = typeof props.children === "string" && !props.children.trim() ? undefined : props.children;
  return (
    <button
      aria-label={usableText(props["aria-label"]) ?? "Toggle sidebar"}
      {...rest}
      type="button"
      class={["ds-sidebar__trigger", props.class]}
      aria-expanded={open() ? "true" : "false"}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) toggle(); }}
    >
      {kids ?? <Icon name="panel-left" fallback={panelLeft} size="sm" class="ds-icon--mirror-rtl" />}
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
