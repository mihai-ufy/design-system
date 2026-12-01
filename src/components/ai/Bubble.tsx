import "./Bubble.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type BubbleVariant = "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive";

export interface BubbleProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: BubbleVariant;
  /** Side of the container the bubble sits on. */
  align?: "start" | "end";
}

/** Chat message bubble surface. Compose with BubbleContent, BubbleReactions, BubbleGroup. */
export function Bubble(props: BubbleProps) {
  const rest = omit(props, "variant", "align", "class", "children");
  const variant = () => props.variant ?? "default";
  const align = () => props.align ?? "start";
  return (
    <div
      {...rest}
      data-variant={variant()}
      data-align={align()}
      class={`ds-bubble ds-bubble--${variant()} ds-bubble--${align()} ${props.class ?? ""}`.trim()}
    >
      {props.children}
    </div>
  );
}

export interface BubbleContentProps extends JSX.HTMLAttributes<HTMLElement> {
  /** When set, renders an anchor instead of a div. */
  href?: string;
}

export function BubbleContent(props: BubbleContentProps) {
  const rest = omit(props, "href", "class", "children");
  const cls = () => `ds-bubble__content ${props.class ?? ""}`.trim();
  return (
    <Show
      when={props.href}
      fallback={<div {...(rest as JSX.HTMLAttributes<HTMLDivElement>)} class={cls()}>{props.children}</div>}
    >
      <a {...(rest as JSX.HTMLAttributes<HTMLAnchorElement>)} href={props.href} class={`${cls()} ds-bubble__content--interactive`}>
        {props.children}
      </a>
    </Show>
  );
}

export interface BubbleReactionsProps extends JSX.HTMLAttributes<HTMLDivElement> {
  side?: "top" | "bottom";
  align?: "start" | "end";
}

export function BubbleReactions(props: BubbleReactionsProps) {
  const rest = omit(props, "side", "align", "class", "children");
  const side = () => props.side ?? "bottom";
  const align = () => props.align ?? "end";
  return (
    <div
      {...rest}
      role={props.role ?? "group"}
      data-side={side()}
      data-align={align()}
      class={`ds-bubble__reactions ds-bubble__reactions--${side()} ds-bubble__reactions--${align()} ${props.class ?? ""}`.trim()}
    >
      {props.children}
    </div>
  );
}

export function BubbleGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} role={props.role ?? "group"} class={`ds-bubble-group ${props.class ?? ""}`.trim()}>
      {props.children}
    </div>
  );
}
