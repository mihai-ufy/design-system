import { Show } from "solid-js";
import { useControllable } from "../useControllable";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { chevronLeft, chevronRight } from "../../icons/glyphs";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Tooltip } from "../Tooltip";
import "./Message.css";
import { isRtl } from "../roving";

export interface MessageProps {
  /**
   * Who authored the turn. A user turn sits at the end of the row (right in left-to-right), its avatar after the text and
   * its MessageContent in a filled bubble; an assistant turn sits at the start, unboxed.
   */
  from: "user" | "assistant";
  /** Author name: the article is named "<name> message", and the avatar by `name`. Default "You" or "Assistant" (by `from`). */
  name?: string;
  /** Avatar image URL, shown only with `showAvatar`; the initials of the name until it loads or when it fails. */
  avatar?: string;
  /** Show a small (24px) avatar beside the message. Default false. */
  showAvatar?: boolean;
  /** MessageContent, MessageActions and anything else, in a column up to 85% of the row's width. */
  children?: JSX.Element;
  /** Added to the `<article>`'s classes. Message takes no other attributes. */
  class?: string;
}

/** A single conversation turn, an `<article>`. Compose with MessageContent, MessageActions and MessageBranch. */
export function Message(props: MessageProps) {
  const label = () => props.name ?? (props.from === "user" ? "You" : "Assistant");
  return (
    <article class={["ds-msg", `ds-msg--${props.from}`, props.class]} aria-label={`${label()} message`}>
      <Show when={props.showAvatar}>
        <Avatar name={label()} src={props.avatar} size="sm" />
      </Show>
      <div class="ds-msg__main">{props.children}</div>
    </article>
  );
}

/** The text of a turn; a filled bubble in a user turn. `class` is added to its div. */
export function MessageContent(props: { children?: JSX.Element; class?: string }) {
  return <div class={["ds-msg__content", props.class]}>{props.children}</div>;
}

/**
 * A `role="toolbar"` (named `label`, default "Message actions") of MessageAction buttons, transparent until the turn is
 * hovered or holds focus (always shown on touch screens). Each action is its own Tab stop: arrow keys don't move focus.
 */
export function MessageActions(props: { children?: JSX.Element; label?: string }) {
  return <div class="ds-msg__actions" role="toolbar" aria-label={props.label ?? "Message actions"}>{props.children}</div>;
}

export interface MessageActionProps {
  /** Accessible name (`aria-label`) and tooltip text, shown on hover or focus. */
  label: string;
  /** Icon or content. */
  children: JSX.Element;
  /** Called on click, Enter or Space, with no arguments. */
  onClick?: () => void;
  /** Toggle state, as `aria-pressed` "true" or "false"; leave it undefined for a plain action (no `aria-pressed`). */
  pressed?: boolean;
  /** Native disabled: out of the Tab order, presses ignored. Default false. */
  disabled?: boolean;
}

/** A small, ghost, circular icon Button in a Tooltip. */
export function MessageAction(props: MessageActionProps) {
  return (
    <Tooltip content={props.label} placement="bottom">
      <Button
        variant="ghost"
        size="sm"
        shape="circle"
        aria-label={props.label}
        aria-pressed={props.pressed === undefined ? undefined : props.pressed ? "true" : "false"}
        disabled={props.disabled}
        onClick={() => props.onClick?.()}
      >
        {props.children}
      </Button>
    </Tooltip>
  );
}

export interface MessageBranchProps {
  /** Number of alternative responses; with 1 or fewer, MessageBranch renders nothing. */
  count: number;
  /** Controlled index (0-based), shown clamped into 0…count-1. A press then only calls `onIndexChange`. */
  index?: number;
  /** Initial index when uncontrolled (clamped too). Default 0. */
  defaultIndex?: number;
  /** Called with the new index on a press or arrow key, also when controlled; not at the first or last version. */
  onIndexChange?: (index: number) => void;
}

/**
 * Previous/next pager for alternative versions of a response: a group named "Response versions", with "N / M" in a
 * polite live region. ArrowLeft/ArrowRight on its buttons page too (mirrored in right-to-left). At the first or last
 * version, Previous or Next stays focusable but `aria-disabled`, and a press does nothing.
 */
export function MessageBranch(props: MessageBranchProps) {
  const [raw, setIdx] = useControllable<number>(() => props.index, props.defaultIndex ?? 0, (v) => props.onIndexChange?.(v));
  const clamp = (n: number) => Math.min(Math.max(n, 0), props.count - 1);
  const idx = () => clamp(raw());
  const go = (n: number) => {
    const next = clamp(n);
    if (next !== idx()) setIdx(next);
  };
  return (
    <Show when={props.count > 1}>
      <div
        class="ds-msg__branch"
        role="group"
        aria-label="Response versions"
        onKeyDown={(e) => {
          const d = isRtl(e.currentTarget) ? -1 : 1;
          if (e.key === "ArrowLeft") go(idx() - d);
          else if (e.key === "ArrowRight") go(idx() + d);
        }}
      >
        <Button variant="ghost" size="sm" shape="circle" aria-label="Previous version" aria-disabled={idx() <= 0 ? "true" : undefined} onClick={() => go(idx() - 1)}>
          <Icon name="chevron-left" fallback={chevronLeft} size="xs" class="ds-icon--mirror-rtl" />
        </Button>
        <span class="ds-msg__branch-count" aria-live="polite">{idx() + 1} / {props.count}</span>
        <Button variant="ghost" size="sm" shape="circle" aria-label="Next version" aria-disabled={idx() >= props.count - 1 ? "true" : undefined} onClick={() => go(idx() + 1)}>
          <Icon name="chevron-right" fallback={chevronRight} size="xs" class="ds-icon--mirror-rtl" />
        </Button>
      </div>
    </Show>
  );
}
