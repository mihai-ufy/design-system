import "./Timeline.css";
import { Show, createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, cleanString, hasContent } from "./sanitize";

export type TimelinePosition = "right" | "left" | "alternate" | "alternate-reverse";
export type TimelineSize = "small" | "large";
export type TimelineDotVariant = "filled" | "outlined";
export type TimelineDotColor = "inherit" | "primary" | "secondary" | "info" | "success" | "error" | "warning" | "grey";

interface TimelineContextValue { position: TimelinePosition; size: TimelineSize }
const TimelineContext = /* @__PURE__ */ createContext<TimelineContextValue>({ position: "right", size: "large" });

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

export interface TimelineProps extends Omit<JSX.OlHTMLAttributes<HTMLOListElement>, "class" | "children"> {
  /** Which side the content sits on, the rail (separator) on the other: "right" puts the rail on the left and the content on the right (default), "left" swaps them. "alternate" puts content on the right for odd items and on the left for even ones; "alternate-reverse" starts on the left. An opposite block, when present, always sits on the other side of the rail. Any other value reads as "right". */
  position?: TimelinePosition;
  /** Dot size for every item without its own `size`: "large" is 32px, "small" 24px. Default "large"; any other value reads as "large". */
  size?: TimelineSize;
  /** Accessible name of the timeline. A blank or non-string name draws no attribute. */
  "aria-label"?: string;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/**
 * A chronological sequence: an ordered list of `TimelineItem` rows, each with a
 * `TimelineSeparator` (a `TimelineDot` joined by `TimelineConnector` lines) and
 * a `TimelineContent`, plus an optional `TimelineOppositeContent` on the other
 * side of the rail. `position` chooses the content side (alternating when
 * "alternate"), `size` the dot size, and items in any order of parts render by
 * role, not by DOM order. Degenerate props read as defaults: unknown
 * `position`/`size` values are "right"/"large" and blank parts draw nothing.
 */
export function Timeline(props: TimelineProps) {
  const rest = omit(props, "position", "size", "aria-label", "class", "children");
  const position = () => oneOf(["right", "left", "alternate", "alternate-reverse"] as const, props.position, "right");
  const size = () => oneOf(["small", "large"] as const, props.size, "large");
  return (
    <Show when={hasContent(props.children)}>
      <TimelineContext value={{ position: position(), size: size() }}>
        <ol
          {...rest}
          aria-label={cleanString(props["aria-label"])}
          data-position={position()}
          data-size={size()}
          class={["ds-timeline", `ds-timeline--${position()}`, `ds-timeline--${size()}`, cleanClass(props.class)]}
        >
          {props.children}
        </ol>
      </TimelineContext>
    </Show>
  );
}

export interface TimelineItemProps extends Omit<JSX.HTMLAttributes<HTMLLIElement>, "class" | "children"> {
  /** Dot size for this item only: "small" (24px) or "large" (32px). Absent or any other value inherits the `Timeline`'s `size`. */
  size?: TimelineSize;
  /** Extra class on the row. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** One event in a `Timeline`: an `<li>` holding a separator, a content block and (optionally) an opposite block, in any DOM order. */
export function TimelineItem(props: TimelineItemProps) {
  const rest = omit(props, "size", "class", "children");
  const parent = useContext(TimelineContext);
  const size = () => (props.size === "small" || props.size === "large" ? props.size : parent.size);
  return (
    <Show when={hasContent(props.children)}>
      <li
        {...rest}
        data-size={size()}
        class={["ds-timeline-item", `ds-timeline-item--${size()}`, cleanClass(props.class)]}
      >
        {props.children}
      </li>
    </Show>
  );
}

export interface TimelineSeparatorProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the separator. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** The rail of an item: a `TimelineDot` with `TimelineConnector` lines above and below it. The connector at the top of the first item and at the bottom of the last are hidden, so the line runs only between dots. Blank content draws nothing. */
export function TimelineSeparator(props: TimelineSeparatorProps) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-timeline__separator", cleanClass(props.class)]}>{props.children}</div>
    </Show>
  );
}

export interface TimelineDotProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
  /** "filled" (default) fills the dot with its `color`; "outlined" keeps the surface fill and colours only the ring. Any other value reads as "filled". */
  variant?: TimelineDotVariant;
  /** Dot colour. Default "inherit" (neutral grey); any other value reads as "inherit". */
  color?: TimelineDotColor;
  /** Extra class on the dot. Blank or non-string values draw nothing. */
  class?: string;
  /** Icon content (usually an `<Icon>`). Blank content draws an empty dot. */
  children?: JSX.Element;
}

/** The marker on the rail: a circle, filled or outlined, in one of the dot colours. */
export function TimelineDot(props: TimelineDotProps) {
  const rest = omit(props, "variant", "color", "class", "children");
  const variant = () => oneOf(["filled", "outlined"] as const, props.variant, "filled");
  const color = () => oneOf(["inherit", "primary", "secondary", "info", "success", "error", "warning", "grey"] as const, props.color, "inherit");
  return (
    <span
      {...rest}
      data-variant={variant()}
      data-color={color()}
      class={["ds-timeline__dot", `ds-timeline__dot--${variant()}`, `ds-timeline__dot--${color()}`, cleanClass(props.class)]}
    >
      {props.children}
    </span>
  );
}

export interface TimelineConnectorProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the connector. Blank or non-string values draw nothing. */
  class?: string;
}

/** The vertical line joining two dots in a `TimelineSeparator`. Purely visual: `aria-hidden`, and hidden at the ends of the timeline. */
export function TimelineConnector(props: TimelineConnectorProps) {
  const rest = omit(props, "class");
  return <div {...rest} aria-hidden="true" class={["ds-timeline__connector", cleanClass(props.class)]} />;
}

export interface TimelineContentProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the content block. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** The main block of an item, on the content side of the rail (the side `Timeline`'s `position` chooses). Blank content draws nothing. */
export function TimelineContent(props: TimelineContentProps) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-timeline__content", cleanClass(props.class)]}>{props.children}</div>
    </Show>
  );
}

export interface TimelineOppositeContentProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the opposite block. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** The secondary block of an item, on the other side of the rail from `TimelineContent` — typically a date or time, drawn muted. Blank content draws nothing. */
export function TimelineOppositeContent(props: TimelineOppositeContentProps) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-timeline__opposite", cleanClass(props.class)]}>{props.children}</div>
    </Show>
  );
}
