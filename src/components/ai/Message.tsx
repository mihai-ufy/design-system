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

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string, trimmed; anything else reads as no value. */
const textOf = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** A finite number truncated toward zero; anything else reads as `fallback`. */
const whole = (v: unknown, fallback: number): number => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : fallback);

export interface MessageProps {
  /** Who authored the turn; user messages align right in a filled bubble. An unknown value reads as "assistant". */
  from: "user" | "assistant";
  /** Display name, used for the avatar and accessible label. A blank one reads as "You" or "Assistant". */
  name?: string;
  /** Avatar image URL. A blank one reads as no image (initials only). */
  avatar?: string;
  /** Show an avatar beside the message. Only boolean `true` counts. */
  showAvatar?: boolean;
  /** Message content. Blank content draws nothing. */
  children?: JSX.Element;
  class?: string;
}

/** A single conversation turn. Compose with MessageContent, MessageActions and MessageBranch. */
export function Message(props: MessageProps) {
  const from = () => (props.from === "user" ? "user" : "assistant");
  const label = () => textOf(props.name) ?? (from() === "user" ? "You" : "Assistant");
  return (
    <Show when={hasContent(props.children)}>
      <article class={["ds-msg", `ds-msg--${from()}`, props.class]} aria-label={`${label()} message`}>
        <Show when={props.showAvatar === true}>
          <Avatar name={label()} src={textOf(props.avatar)} size="sm" />
        </Show>
        <div class="ds-msg__main">{props.children}</div>
      </article>
    </Show>
  );
}

export function MessageContent(props: { children?: JSX.Element; class?: string }) {
  return (
    <Show when={hasContent(props.children)}>
      <div class={["ds-msg__content", props.class]}>{props.children}</div>
    </Show>
  );
}

export function MessageActions(props: { children?: JSX.Element; label?: string }) {
  return (
    <Show when={hasContent(props.children)}>
      <div class="ds-msg__actions" role="toolbar" aria-label={textOf(props.label) ?? "Message actions"}>{props.children}</div>
    </Show>
  );
}

export interface MessageActionProps {
  /** Accessible name and tooltip text. A blank one draws nothing. */
  label: string;
  /** Icon or content. */
  children: JSX.Element;
  onClick?: () => void;
  /** Only boolean `true` counts as pressed. */
  pressed?: boolean;
  /** Only boolean `true` disables. */
  disabled?: boolean;
}

export function MessageAction(props: MessageActionProps) {
  const name = () => textOf(props.label);
  return (
    <Show when={name()}>
      <Tooltip content={name()} placement="bottom">
        <Button
          variant="ghost"
          size="sm"
          shape="circle"
          aria-label={name()}
          aria-pressed={props.pressed === undefined ? undefined : props.pressed === true ? "true" : "false"}
          disabled={props.disabled === true}
          onClick={() => props.onClick?.()}
        >
          {props.children}
        </Button>
      </Tooltip>
    </Show>
  );
}

export interface MessageBranchProps {
  /** Number of alternative responses; hidden when fewer than 2. A non-finite or fractional value reads as a whole count. */
  count: number;
  /** Controlled index (0-based), clamped to the drawn versions. */
  index?: number;
  /** Initial version when uncontrolled (0-based), clamped to the drawn versions. Default 0. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
}

/** Previous/next pager for alternative versions of a response. */
export function MessageBranch(props: MessageBranchProps) {
  const count = () => Math.max(0, whole(props.count, 0));
  const [raw, setIdx] = useControllable<number>(() => props.index, whole(props.defaultIndex, 0), (v) => props.onIndexChange?.(v));
  const clamp = (n: number) => Math.min(Math.max(whole(n, 0), 0), Math.max(count() - 1, 0));
  const idx = () => clamp(raw());
  const go = (n: number) => {
    const next = clamp(n);
    if (next !== idx()) setIdx(next);
  };
  return (
    <Show when={count() > 1}>
      <div
        class="ds-msg__branch"
        role="group"
        aria-label="Response versions"
        onKeyDown={(e) => {
          const d = isRtl(e.currentTarget) ? -1 : 1;
          if (e.key === "ArrowLeft") go(idx() - d);
          else if (e.key === "ArrowRight") go(idx() + d);
          else if (e.key === "Home") go(0);
          else if (e.key === "End") go(count() - 1);
        }}
      >
        <Button variant="ghost" size="sm" shape="circle" aria-label="Previous version" aria-disabled={idx() <= 0 ? "true" : undefined} onClick={() => go(idx() - 1)}>
          <Icon name="chevron-left" fallback={chevronLeft} size="xs" class="ds-icon--mirror-rtl" />
        </Button>
        <span class="ds-msg__branch-count" aria-live="polite">{idx() + 1} / {count()}</span>
        <Button variant="ghost" size="sm" shape="circle" aria-label="Next version" aria-disabled={idx() >= count() - 1 ? "true" : undefined} onClick={() => go(idx() + 1)}>
          <Icon name="chevron-right" fallback={chevronRight} size="xs" class="ds-icon--mirror-rtl" />
        </Button>
      </div>
    </Show>
  );
}
