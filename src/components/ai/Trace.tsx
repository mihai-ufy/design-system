import { Disclosure } from "../disclosure";
import { createContext, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { arrowUpRight, chevronRight } from "../../icons/glyphs";
import { useControllable } from "../useControllable";
import "./Trace.css";

/** A class value with no degenerate entries: only a non-blank string counts. A number such as `class={123}` draws no class at all. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
/** A non-blank string, or undefined: a blank or non-string `id`, `title` or `aria-label` draws nothing. */
const usable = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped. Tabs and newlines are stripped and leading C0
 * controls/spaces ignored first, as the URL parser does, so `java\tscript:` does not slip past. As in Button.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

export type TraceStatus = "running" | "error" | "pending";

export interface TraceProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/** List of rows for the steps an agent takes. Also styles any trigger or link wrapping a TraceLine. */
export function Trace(props: TraceProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} id={usable(props.id)} title={usable(props.title)} aria-label={usable(props["aria-label"])}
      class={["ds-trace", cleanClass(props.class)]}>{props.children}</div>
  );
}

export interface TraceLineProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /**
   * No status means the work is done. "running" sets aria-busy and shimmers the title; "error" (red) and "pending"
   * (dimmed) only change the row's look, so say them in the title too. Any other value reads as no status.
   */
  status?: TraceStatus;
}

/** A single row, always a span; wrap it in a TraceCollapsibleTrigger, a TraceLink or another trigger (e.g. a Popover's) to make it interactive. */
export function TraceLine(props: TraceLineProps) {
  const rest = omit(props, "class", "children", "status");
  // Unknown statuses have no stylesheet rule and must not leak as a data-status: only the known ones count.
  const status = (): TraceStatus | undefined =>
    props.status === "running" || props.status === "error" || props.status === "pending" ? props.status : undefined;
  return (
    <span {...rest} id={usable(props.id)} title={usable(props.title)} aria-label={usable(props["aria-label"])}
      class={["ds-trace__line", cleanClass(props.class)]} data-status={status()} aria-busy={status() === "running" ? "true" : undefined}>
      {props.children}
    </span>
  );
}

/** Decorative icon. Before the title it names the action; after it, it is an indicator. */
export function TraceIcon(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__icon", cleanClass(props.class)]} aria-hidden="true">{props.children}</span>;
}

/** One line of text. Truncates, and shimmers while the line is running. */
export function TraceTitle(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__title", cleanClass(props.class)]}>{props.children}</span>;
}

/** Secondary text such as a count or duration. Does not truncate; in a narrow host it drops to its own line and breaks a word longer than the host instead. */
export function TraceDescription(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__description", cleanClass(props.class)]}>{props.children}</span>;
}

export interface TraceCollapsibleProps {
  children?: JSX.Element;
  /** Controlled expanded state. Only a boolean counts; any other value reads as uncontrolled. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Only boolean `true` counts. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is pressed, also when controlled. Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

const OpenContext = /* @__PURE__ */ createContext<() => boolean>(() => false);

/** A row that expands to show details: a TraceCollapsibleTrigger followed by a TraceCollapsibleContent. */
export function TraceCollapsible(props: TraceCollapsibleProps) {
  const [isOpen, setOpen] = useControllable(
    () => (props.open === undefined ? undefined : props.open === true),
    props.defaultOpen === true,
    (o) => { if (typeof props.onOpenChange === "function") props.onOpenChange(o); });
  return (
    <OpenContext value={isOpen}>
      <Disclosure class={["ds-trace__collapsible", cleanClass(props.class)]} open={isOpen()} onOpenChange={setOpen}>
        {props.children}
      </Disclosure>
    </OpenContext>
  );
}

/** Toggle button wrapping a TraceLine. Adds a chevron after the line. */
export function TraceCollapsibleTrigger(props: { children?: JSX.Element; class?: string }) {
  return (
    <Disclosure.Trigger class={["ds-trace__trigger", cleanClass(props.class)]}>
      {props.children}
      <Icon name="chevron-right" fallback={chevronRight} size="xs" class="ds-trace__chevron" />
    </Disclosure.Trigger>
  );
}

export interface TraceCollapsibleContentProps {
  children?: JSX.Element;
  /**
   * Keep content mounted (with the hidden attribute) while closed, preserving nested row state. It then opens and
   * closes without the height animation. Only boolean `true` counts. Default false.
   */
  keepMounted?: boolean;
  class?: string;
}

/** Details under the trigger, indented with a guide line. Unmounted once closed (after its closing animation) unless keepMounted. */
export function TraceCollapsibleContent(props: TraceCollapsibleContentProps) {
  const open = useContext(OpenContext);
  const inner = () => <div class="ds-trace__content-inner">{props.children}</div>;
  return (
    <Show
      when={props.keepMounted === true}
      fallback={<Disclosure.Content class={["ds-trace__content", cleanClass(props.class)]}>{inner()}</Disclosure.Content>}
    >
      <div class={["ds-trace__content", cleanClass(props.class)]} hidden={!open()}>{inner()}</div>
    </Show>
  );
}

export interface TraceLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  children?: JSX.Element;
}

/**
 * Anchor wrapping a TraceLine. With target="_blank" it gets rel="noopener noreferrer" (replacing any rel passed), an
 * arrow and "(opens in a new tab)" for screen readers. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href
 * draws no `href`, so it navigates nowhere.
 */
export function TraceLink(props: TraceLinkProps) {
  const rest = omit(props, "class", "children", "target", "rel", "href");
  /** A blank target draws no target attribute; a non-blank one is trimmed, so `" _blank "` still gets the guard below. */
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const external = () => target() === "_blank";
  return (
    <a {...rest} id={usable(props.id)} title={usable(props.title)} aria-label={usable(props["aria-label"])}
      href={safeHref(props.href)} target={target()}
      rel={external() ? "noopener noreferrer" : usable(props.rel)}
      class={["ds-trace__link", cleanClass(props.class)]}>
      {props.children}
      <Show when={external()}>
        <Icon name="arrow-up-right" fallback={arrowUpRight} size="xs" class="ds-trace__arrow" />
        <span class="ds-trace__sr">(opens in a new tab)</span>
      </Show>
    </a>
  );
}
