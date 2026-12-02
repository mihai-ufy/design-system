import { createContext, createEffect, createMemo, createSignal, createUniqueId, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { useControllable } from "./useControllable";
import { focusable, rovingKeydown } from "./roving";

/**
 * In-house disclosure (show/hide) primitive behind Collapse, Accordion and the AI panels (Tool, Reasoning, Task, ...).
 * It replaces Kobalte's Collapsible with the same three parts and the same data attributes, so stylesheets keep working:
 *
 * - root and trigger get `data-expanded` / `data-closed` (and `data-disabled`);
 * - the trigger is a `<button type="button">` with `aria-expanded` and, while open, `aria-controls`;
 * - the content is unmounted while closed, but stays mounted until its closing CSS animation ends, and exposes its
 *   natural height as `--ds-disclosure-height` for the `ds-collapse-down/up` keyframes. Content that is open on first
 *   render does not animate in.
 *
 * Kept free of CSS imports so any component can use it without pulling in another component's styles.
 */
interface DisclosureContextValue {
  open: () => boolean;
  disabled: () => boolean;
  toggle: () => void;
  contentId: () => string;
  triggerId: () => string;
  dataset: () => Record<string, string | undefined>;
  /** Section of a DisclosureGroup: the content is a region labelled by the trigger. */
  grouped: boolean;
  /** The trigger cannot close the open section (a non-collapsible single-mode group). */
  locked: () => boolean;
  /** Whether a DisclosureContent is rendered, so `aria-controls` never points at nothing. */
  hasContent: () => boolean;
  setHasContent: (v: boolean) => void;
}

const DisclosureContext = createContext<DisclosureContextValue>();

function useDisclosure() {
  const ctx = useContext(DisclosureContext);
  if (!ctx) throw new Error("Disclosure parts must be rendered inside <Disclosure>");
  return ctx;
}

export interface DisclosureProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Base for the generated trigger/content ids. */
  id?: string;
}

/** Internal props DisclosureGroupItem passes down. */
interface GroupedProps { grouped?: boolean; locked?: boolean }

export function Disclosure(props: DisclosureProps) {
  const p = props as DisclosureProps & GroupedProps;
  const uid = createUniqueId();
  const rest = omit(p, "open", "defaultOpen", "disabled", "onOpenChange", "id", "children", "grouped", "locked");
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, (v) => props.onOpenChange?.(v));
  const base = () => props.id ?? `ds-disclosure-${uid}`;
  const [hasContent, setHasContent] = createSignal(false, { ownedWrite: true });
  const dataset = createMemo(() => ({
    "data-expanded": open() ? "" : undefined,
    "data-closed": open() ? undefined : "",
    "data-disabled": props.disabled ? "" : undefined,
  }));
  const ctx: DisclosureContextValue = {
    open,
    disabled: () => !!props.disabled,
    toggle: () => { if (!props.disabled) setOpen(!open()); },
    contentId: () => `${base()}-content`,
    triggerId: () => `${base()}-trigger`,
    dataset,
    grouped: !!p.grouped,
    locked: () => !!p.locked,
    hasContent,
    setHasContent,
  };
  return (
    <DisclosureContext value={ctx}>
      <div {...rest} {...dataset()}>{props.children}</div>
    </DisclosureContext>
  );
}

export type DisclosureTriggerProps = JSX.ButtonHTMLAttributes<HTMLButtonElement>;

export function DisclosureTrigger(props: DisclosureTriggerProps) {
  const ctx = useDisclosure();
  const rest = omit(props, "onClick", "children");
  return (
    <button
      type="button"
      id={ctx.triggerId()}
      aria-expanded={ctx.open() ? "true" : "false"}
      aria-controls={ctx.open() && ctx.hasContent() ? ctx.contentId() : undefined}
      aria-disabled={ctx.locked() ? "true" : undefined}
      disabled={ctx.disabled()}
      data-disclosure-trigger={ctx.grouped ? "" : undefined}
      {...ctx.dataset()}
      {...rest}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) ctx.toggle(); }}
    >
      {props.children}
    </button>
  );
}

export type DisclosureContentProps = JSX.HTMLAttributes<HTMLDivElement>;

export function DisclosureContent(props: DisclosureContentProps) {
  const ctx = useDisclosure();
  const rest = omit(props, "ref", "children");
  // `exited` turns true once a closing animation has finished (or when there is none); until then a closed panel
  // stays mounted so the animation can play.
  const [exited, setExited] = createSignal(!ctx.open());
  const present = () => ctx.open() || !exited();
  let el: HTMLDivElement | undefined;
  let mounted = false;
  createEffect(() => true, () => { ctx.setHasContent(true); return () => ctx.setHasContent(false); });
  createEffect(() => ctx.open(), (open) => {
    const first = !mounted;
    mounted = true;
    if (open) setExited(false);
    if (!el) return;
    // Measure the natural height with animations off, for the height keyframes.
    el.style.animationName = "none";
    el.style.setProperty("--ds-disclosure-height", `${el.getBoundingClientRect().height}px`);
    if (first) return; // open on first render: no entrance animation (cleared on the next toggle)
    el.style.animationName = "";
    if (open) return;
    const style = getComputedStyle(el);
    const animated = style.animationName && style.animationName !== "none" && style.animationDuration.split(",").some((d) => parseFloat(d) > 0);
    if (!animated) { setExited(true); return; }
    const node = el;
    // Only the closing animation counts: closing mid-opening cancels the opening one, and that cancel event arrives
    // after this listener is attached.
    const closing = style.animationName;
    const done = (e: AnimationEvent) => { if (e.target === node && closing.split(",").map((n) => n.trim()).includes(e.animationName)) setExited(true); };
    node.addEventListener("animationend", done);
    node.addEventListener("animationcancel", done);
    return () => { node.removeEventListener("animationend", done); node.removeEventListener("animationcancel", done); };
  });
  return (
    <Show when={present()}>
      <div
        ref={(node) => { el = node; }}
        id={ctx.contentId()}
        role={ctx.grouped ? "region" : undefined}
        aria-labelledby={ctx.grouped ? ctx.triggerId() : undefined}
        {...ctx.dataset()}
        {...rest}
      >
        {props.children}
      </div>
    </Show>
  );
}

/** A heading around a section's trigger (accordions); carries the same data attributes as the trigger. */
export function DisclosureHeader(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const ctx = useDisclosure();
  return <h3 {...ctx.dataset()} {...props} />;
}

Disclosure.Trigger = DisclosureTrigger;
Disclosure.Content = DisclosureContent;
Disclosure.Header = DisclosureHeader;

interface DisclosureGroupContextValue {
  isOpen: (value: string) => boolean;
  setOpen: (value: string, open: boolean) => void;
  locked: (value: string) => boolean;
}

const DisclosureGroupContext = createContext<DisclosureGroupContextValue>();

export interface DisclosureGroupProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Allow several open sections. Default false: opening one closes the others. */
  multiple?: boolean;
  /** Single mode only: the open section can be closed. Default true. */
  collapsible?: boolean;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

/**
 * Accordion behaviour over a set of DisclosureGroupItems: one shared list of open values and Up/Down/Home/End
 * moving focus between the section triggers (each trigger stays a tab stop, as in the WAI-ARIA accordion pattern).
 */
export function DisclosureGroup(props: DisclosureGroupProps) {
  const rest = omit(props, "multiple", "collapsible", "value", "defaultValue", "onChange", "onKeyDown", "children");
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? [], (v) => props.onChange?.(v));
  const canClose = () => props.multiple || props.collapsible !== false;
  const ctx: DisclosureGroupContextValue = {
    isOpen: (v) => value().includes(v),
    setOpen: (v, open) => {
      if (open) setValue(props.multiple ? [...value().filter((x) => x !== v), v] : [v]);
      else if (canClose()) setValue(value().filter((x) => x !== v));
    },
    locked: (v) => !canClose() && value().includes(v),
  };
  let root!: HTMLDivElement;
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented || !(e.target as Element).matches("[data-disclosure-trigger]")) return;
    // Only this group's triggers, not those of a group nested in a section.
    const triggers = focusable(root.querySelectorAll("[data-disclosure-trigger]")).filter((t) => t.closest("[data-disclosure-group]") === root);
    if (triggers.includes(e.target as HTMLElement)) rovingKeydown(e, triggers, { orientation: "vertical" });
  };
  return (
    <DisclosureGroupContext value={ctx}>
      <div ref={root} data-disclosure-group="" {...rest} onKeyDown={onKeyDown}>{props.children}</div>
    </DisclosureGroupContext>
  );
}

export interface DisclosureGroupItemProps extends Omit<DisclosureProps, "open" | "defaultOpen" | "onOpenChange"> {
  value: string;
}

/** One section of a DisclosureGroup; its content is a region labelled by its trigger. */
export function DisclosureGroupItem(props: DisclosureGroupItemProps) {
  const group = useContext(DisclosureGroupContext);
  if (!group) throw new Error("DisclosureGroupItem must be rendered inside <DisclosureGroup>");
  const rest = omit(props, "value");
  const Root = Disclosure as (p: DisclosureProps & GroupedProps) => JSX.Element;
  return (
    <Root
      {...rest}
      grouped
      locked={group.locked(props.value)}
      open={group.isOpen(props.value)}
      onOpenChange={(open) => group.setOpen(props.value, open)}
    />
  );
}
