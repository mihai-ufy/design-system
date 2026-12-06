import { Disclosure } from "../disclosure";
import { createContext, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { arrowUpRight, chevronRight } from "../../icons/glyphs";
import { useControllable } from "../useControllable";
import "./Trace.css";

export type TraceStatus = "running" | "error" | "pending";

export interface TraceProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/** List of rows for the steps an agent takes. Also styles any trigger or link wrapping a TraceLine. */
export function Trace(props: TraceProps) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-trace", props.class]}>{props.children}</div>;
}

export interface TraceLineProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /**
   * No status means the work is done. "running" sets aria-busy and shimmers the title; "error" (red) and "pending"
   * (dimmed) only change the row's look, so say them in the title too.
   */
  status?: TraceStatus;
}

/** A single row, always a span; wrap it in a TraceCollapsibleTrigger, a TraceLink or another trigger (e.g. a Popover's) to make it interactive. */
export function TraceLine(props: TraceLineProps) {
  const rest = omit(props, "class", "children", "status");
  return (
    <span {...rest} class={["ds-trace__line", props.class]} data-status={props.status} aria-busy={props.status === "running" ? "true" : undefined}>
      {props.children}
    </span>
  );
}

/** Decorative icon. Before the title it names the action; after it, it is an indicator. */
export function TraceIcon(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__icon", props.class]} aria-hidden="true">{props.children}</span>;
}

/** One line of text. Truncates, and shimmers while the line is running. */
export function TraceTitle(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__title", props.class]}>{props.children}</span>;
}

/** Secondary text such as a count or duration. Does not truncate. */
export function TraceDescription(props: { children?: JSX.Element; class?: string }) {
  return <span class={["ds-trace__description", props.class]}>{props.children}</span>;
}

export interface TraceCollapsibleProps {
  children?: JSX.Element;
  /** Controlled expanded state. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is pressed, also when controlled. */
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

const OpenContext = /* @__PURE__ */ createContext<() => boolean>(() => false);

/** A row that expands to show details: a TraceCollapsibleTrigger followed by a TraceCollapsibleContent. */
export function TraceCollapsible(props: TraceCollapsibleProps) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, (o) => props.onOpenChange?.(o));
  return (
    <OpenContext value={isOpen}>
      <Disclosure class={["ds-trace__collapsible", props.class]} open={isOpen()} onOpenChange={setOpen}>
        {props.children}
      </Disclosure>
    </OpenContext>
  );
}

/** Toggle button wrapping a TraceLine. Adds a chevron after the line. */
export function TraceCollapsibleTrigger(props: { children?: JSX.Element; class?: string }) {
  return (
    <Disclosure.Trigger class={["ds-trace__trigger", props.class]}>
      {props.children}
      <Icon name="chevron-right" fallback={chevronRight} size="xs" class="ds-trace__chevron" />
    </Disclosure.Trigger>
  );
}

export interface TraceCollapsibleContentProps {
  children?: JSX.Element;
  /**
   * Keep content mounted (with the hidden attribute) while closed, preserving nested row state. It then opens and
   * closes without the height animation. Default false.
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
      when={props.keepMounted}
      fallback={<Disclosure.Content class={["ds-trace__content", props.class]}>{inner()}</Disclosure.Content>}
    >
      <div class={["ds-trace__content", props.class]} hidden={!open()}>{inner()}</div>
    </Show>
  );
}

export interface TraceLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  children?: JSX.Element;
}

/**
 * Anchor wrapping a TraceLine. With target="_blank" it gets rel="noopener noreferrer" (replacing any rel passed), an
 * arrow and "(opens in a new tab)" for screen readers.
 */
export function TraceLink(props: TraceLinkProps) {
  const rest = omit(props, "class", "children", "target", "rel");
  const external = () => props.target === "_blank";
  return (
    <a {...rest} target={props.target} rel={external() ? "noopener noreferrer" : props.rel} class={["ds-trace__link", props.class]}>
      {props.children}
      <Show when={external()}>
        <Icon name="arrow-up-right" fallback={arrowUpRight} size="xs" class="ds-trace__arrow" />
        <span class="ds-trace__sr">(opens in a new tab)</span>
      </Show>
    </a>
  );
}
