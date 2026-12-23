import "./Bubble.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type BubbleVariant = "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive";

export interface BubbleProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Surface style of its BubbleContent. "ghost" is unframed and drops the 80% max-width. Default "default". */
  variant?: BubbleVariant;
  /**
   * Side of the container the bubble sits on. It sets align-self, so the parent must be a flex column (BubbleGroup is
   * one). Default "start".
   */
  align?: "start" | "end";
}

/**
 * Chat message bubble: sizes to its content, up to 80% of the container's width. The surface (fill, border, padding)
 * is drawn by the BubbleContent inside it; add BubbleReactions and group bubbles with BubbleGroup. Other attributes go
 * on the root div.
 */
export function Bubble(props: BubbleProps) {
  const rest = omit(props, "variant", "align", "class", "children");
  // Unknown values have no stylesheet rule, so they would draw unstyled under a class nothing styles;
  // read them as the defaults, as in Badge.
  const variant = (): BubbleVariant =>
    (["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as readonly string[]).includes(props.variant ?? "")
      ? props.variant! : "default";
  const align = (): "start" | "end" => (props.align === "end" ? "end" : "start");
  return (
    <div
      {...rest}
      data-variant={variant()}
      data-align={align()}
      class={["ds-bubble", `ds-bubble--${variant()}`, `ds-bubble--${align()}`, props.class]}
    >
      {props.children}
    </div>
  );
}

export interface BubbleContentProps extends JSX.HTMLAttributes<HTMLElement> {
  /** When set (not empty), renders an anchor instead of a div, with a hover tint and a focus ring. */
  href?: string;
}

/** The bubble's surface and text. Other attributes go on the div (or the anchor, with href). */
export function BubbleContent(props: BubbleContentProps) {
  const rest = omit(props, "href", "class", "children");
  const cls = () => ["ds-bubble__content", props.class];
  return (
    <Show
      when={props.href}
      fallback={<div {...(rest as JSX.HTMLAttributes<HTMLDivElement>)} class={cls()}>{props.children}</div>}
    >
      <a {...(rest as JSX.HTMLAttributes<HTMLAnchorElement>)} href={props.href} class={[cls(), "ds-bubble__content--interactive"]}>
        {props.children}
      </a>
    </Show>
  );
}

export interface BubbleReactionsProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Edge of the bubble the pill overlaps; the bubble gets a margin on that side to make room. Default "bottom". */
  side?: "top" | "bottom";
  /** End of that edge the pill sits at (mirrored in RTL). Default "end". */
  align?: "start" | "end";
}

/**
 * A pill of reactions overlapping an edge of the Bubble it is a direct child of. role="group" unless you pass another
 * role; name it with aria-label. Other attributes go on the div.
 */
export function BubbleReactions(props: BubbleReactionsProps) {
  const rest = omit(props, "side", "align", "class", "children");
  const side = (): "top" | "bottom" => (props.side === "top" ? "top" : "bottom");
  const align = (): "start" | "end" => (props.align === "start" ? "start" : "end");
  return (
    <div
      {...rest}
      role={props.role ?? "group"}
      data-side={side()}
      data-align={align()}
      class={["ds-bubble__reactions", `ds-bubble__reactions--${side()}`, `ds-bubble__reactions--${align()}`, props.class]}
    >
      {props.children}
    </div>
  );
}

/**
 * Stacks consecutive bubbles from one sender in a full-width flex column. role="group" unless you pass another role;
 * name it with aria-label, e.g. the sender. Other attributes go on the div.
 */
export function BubbleGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} role={props.role ?? "group"} class={["ds-bubble-group", props.class]}>
      {props.children}
    </div>
  );
}
