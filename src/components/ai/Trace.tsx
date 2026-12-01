import { Collapsible } from "@kobalte/core/collapsible";
import { createContext, createSignal, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Trace.css";

export type TraceStatus = "running" | "error" | "pending";

export interface TraceProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/** List of rows for the steps an agent takes. Also styles any trigger or link wrapping a TraceLine. */
export function Trace(props: TraceProps) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={`ds-trace ${props.class ?? ""}`}>{props.children}</div>;
}

export interface TraceLineProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** No status means the work is done. */
  status?: TraceStatus;
}

/** A single row. A span by default; wrap in a trigger, link or dialog trigger to make it interactive. */
export function TraceLine(props: TraceLineProps) {
  const rest = omit(props, "class", "children", "status");
  return (
    <span {...rest} class={`ds-trace__line ${props.class ?? ""}`} data-status={props.status} aria-busy={props.status === "running" ? "true" : undefined}>
      {props.children}
    </span>
  );
}

/** Decorative icon. Before the title it names the action; after it, it is an indicator. */
export function TraceIcon(props: { children?: JSX.Element; class?: string }) {
  return <span class={`ds-trace__icon ${props.class ?? ""}`} aria-hidden="true">{props.children}</span>;
}

/** One line of text. Truncates, and shimmers while the line is running. */
export function TraceTitle(props: { children?: JSX.Element; class?: string }) {
  return <span class={`ds-trace__title ${props.class ?? ""}`}>{props.children}</span>;
}

/** Secondary text such as a count or duration. Does not truncate. */
export function TraceDescription(props: { children?: JSX.Element; class?: string }) {
  return <span class={`ds-trace__description ${props.class ?? ""}`}>{props.children}</span>;
}

export interface TraceCollapsibleProps {
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

const OpenContext = createContext<() => boolean>(() => false);

export function TraceCollapsible(props: TraceCollapsibleProps) {
  const [inner, setInner] = createSignal(props.defaultOpen ?? false);
  const isOpen = () => props.open ?? inner();
  return (
    <OpenContext value={isOpen}>
      <Collapsible
        class={`ds-trace__collapsible ${props.class ?? ""}`}
        open={props.open}
        defaultOpen={props.defaultOpen ?? false}
        onOpenChange={(o) => { setInner(o); props.onOpenChange?.(o); }}
      >
        {props.children}
      </Collapsible>
    </OpenContext>
  );
}

/** Toggle button wrapping a TraceLine. Adds a chevron after the line. */
export function TraceCollapsibleTrigger(props: { children?: JSX.Element; class?: string }) {
  return (
    <Collapsible.Trigger class={`ds-trace__trigger ${props.class ?? ""}`}>
      {props.children}
      <svg class="ds-trace__chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
    </Collapsible.Trigger>
  );
}

export interface TraceCollapsibleContentProps {
  children?: JSX.Element;
  /** Keep content mounted while closed, preserving nested row state. */
  keepMounted?: boolean;
  class?: string;
}

export function TraceCollapsibleContent(props: TraceCollapsibleContentProps) {
  const open = useContext(OpenContext);
  const inner = () => <div class="ds-trace__content-inner">{props.children}</div>;
  return (
    <Show
      when={props.keepMounted}
      fallback={<Collapsible.Content class={`ds-trace__content ${props.class ?? ""}`}>{inner()}</Collapsible.Content>}
    >
      <div class={`ds-trace__content ${props.class ?? ""}`} hidden={!open()}>{inner()}</div>
    </Show>
  );
}

export interface TraceLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  children?: JSX.Element;
}

/** Anchor wrapping a TraceLine. External links open in a new tab, show an arrow and announce it. */
export function TraceLink(props: TraceLinkProps) {
  const rest = omit(props, "class", "children", "target", "rel");
  const external = () => props.target === "_blank";
  return (
    <a {...rest} target={props.target} rel={external() ? "noopener noreferrer" : props.rel} class={`ds-trace__link ${props.class ?? ""}`}>
      {props.children}
      <Show when={external()}>
        <svg class="ds-trace__arrow" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" /></svg>
        <span class="ds-trace__sr">(opens in a new tab)</span>
      </Show>
    </a>
  );
}
