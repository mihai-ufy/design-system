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
  /** Who authored the turn; user messages align right in a filled bubble. */
  from: "user" | "assistant";
  /** Display name, used for the avatar and accessible label. */
  name?: string;
  avatar?: string;
  /** Show an avatar beside the message. */
  showAvatar?: boolean;
  children?: JSX.Element;
  class?: string;
}

/** A single conversation turn. Compose with MessageContent, MessageActions and MessageBranch. */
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

export function MessageContent(props: { children?: JSX.Element; class?: string }) {
  return <div class={["ds-msg__content", props.class]}>{props.children}</div>;
}

export function MessageActions(props: { children?: JSX.Element; label?: string }) {
  return <div class="ds-msg__actions" role="toolbar" aria-label={props.label ?? "Message actions"}>{props.children}</div>;
}

export interface MessageActionProps {
  /** Accessible name and tooltip text. */
  label: string;
  /** Icon or content. */
  children: JSX.Element;
  onClick?: () => void;
  pressed?: boolean;
  disabled?: boolean;
}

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
  /** Number of alternative responses. */
  count: number;
  /** Controlled index (0-based). */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
}

/** Previous/next pager for alternative versions of a response. */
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
