import { createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { LoadingDots } from "../LoadingDots";
import { onWidthChange } from "../onWidthChange";
import "./Chat.css";

/** A non-blank string, else the fallback: a blank or non-string label would leave an unnamed log or field. */
const named = (v: unknown, fallback: string): string => (typeof v === "string" && v.trim() ? v : fallback);

/**
 * A usable positive CSS height for the viewport. A number is px; a string must be a length, percentage,
 * calc() or var() greater than zero. Anything else ("abc", "0", "-5px", NaN) would set --ds-chat-height
 * to a value that invalidates the viewport's height at computed-value time, so it collapses to auto
 * and the thread stops scrolling.
 */
const heightOf = (v: unknown): string => {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? `${v}px` : "28rem";
  if (typeof v === "string") {
    const t = v.trim();
    if (!/^(?:\d*\.?\d+(?:px|%|em|rem|vh|vw|svh|svw|dvh|dvw|ch|ex|cm|mm|in|pt|pc|q)|calc\(.+\)|var\(.+\))$/i.test(t)) return "28rem";
    if (/^\d*\.?\d+(?:px|%|em|rem|vh|vw|svh|svw|dvh|dvw|ch|ex|cm|mm|in|pt|pc|q)$/i.test(t) && Number.parseFloat(t) <= 0) return "28rem";
    return t;
  }
  return "28rem";
};

export interface ChatProps {
  /** Accessible name for the conversation log. Default "Conversation"; a blank or non-string value reads as the default. */
  label?: string;
  /** Pixel distance from the bottom within which the thread is considered "at bottom". Default 32; a negative or non-finite value reads as the default. */
  threshold?: number;
  /** Height of the scroll viewport (CSS value). Default "28rem"; a blank or unusable value reads as the default. */
  height?: string;
  /** Extra class on the root section. Chat takes no other HTML attributes; a blank or non-string value adds nothing. */
  class?: string;
  /** The thread, usually ChatMessage elements. */
  children?: JSX.Element;
  /** Pinned below the thread, e.g. a ChatInput. */
  footer?: JSX.Element;
}

/**
 * Conversation thread. Opens scrolled to the bottom and sticks there while content grows (streaming), but stops
 * following once the user scrolls more than `threshold` pixels up, showing a "Jump to latest" button until they are back.
 */
export function Chat(props: ChatProps) {
  let viewport!: HTMLDivElement;
  let content!: HTMLDivElement;
  const [atBottom, setAtBottom] = createSignal(true);
  let stick = true;

  const distance = () => viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
  const scrollToBottom = (smooth = false) => {
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };
  const threshold = () => (typeof props.threshold === "number" && Number.isFinite(props.threshold) && props.threshold >= 0 ? props.threshold : 32);
  const isNear = () => distance() <= threshold();
  const onScroll = () => {
    const near = isNear();
    stick = near;
    setAtBottom(near);
  };

  onSettled(() => {
    scrollToBottom();
    const ro = new ResizeObserver(() => { if (stick) scrollToBottom(); else setAtBottom(isNear()); });
    ro.observe(content);
    return () => ro.disconnect();
  });

  const jump = () => { stick = true; setAtBottom(true); scrollToBottom(true); };

  return (
    <section class={["ds-chat", typeof props.class === "string" && props.class.trim() ? props.class.trim() : undefined]} style={{ "--ds-chat-height": heightOf(props.height) }}>
      <div class="ds-chat__frame">
        <div
          ref={viewport}
          class="ds-chat__viewport"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label={named(props.label, "Conversation")}
          tabindex="0"
          onScroll={onScroll}
        >
          <div ref={content} class="ds-chat__content">{props.children}</div>
        </div>
        <Show when={!atBottom()}>
          <Button class="ds-chat__jump" size="sm" variant="secondary" shape="pill" onClick={jump} aria-label="Jump to latest message">
            Jump to latest
          </Button>
        </Show>
      </div>
      <Show when={props.footer}><div class="ds-chat__footer">{props.footer}</div></Show>
    </section>
  );
}

export interface ChatMessageProps {
  /** "user" sits at the end in an inverted bubble; "system" is a centred note without avatar, label, meta or streaming state. Any other value reads as "assistant". */
  role: "user" | "assistant" | "system";
  /** Display name used for the avatar and the label ("<name> message"). Default "You" for user, else "Assistant"; a blank or non-string value reads as the default. */
  name?: string;
  /** Sets aria-busy and shows a blinking caret after the content. Only boolean true counts. */
  streaming?: boolean;
  /** Footer slot, e.g. timestamp or actions. */
  meta?: JSX.Element;
  /** Message content. Without any, the bubble shows typing dots named "Assistant is typing", streaming or not. */
  children?: JSX.Element;
}

/** One message: an article with an avatar, a bubble and an optional meta line, or a plain note for role="system". */
export function ChatMessage(props: ChatMessageProps) {
  const role = (): "user" | "assistant" | "system" => (props.role === "user" || props.role === "system" ? props.role : "assistant");
  const name = () => named(props.name, role() === "user" ? "You" : "Assistant");
  const streaming = () => props.streaming === true;
  return (
    <Show
      when={role() !== "system"}
      fallback={<div class="ds-chat-msg ds-chat-msg--system">{props.children}</div>}
    >
      <article class={["ds-chat-msg", `ds-chat-msg--${role()}`]} aria-label={`${name()} message`} aria-busy={streaming() ? "true" : undefined}>
        <Avatar name={name()} size="sm" />
        <div class="ds-chat-msg__main">
          <div class="ds-chat-msg__bubble">
            <Show when={props.children} fallback={<LoadingDots size="sm" label="Assistant is typing" />}>
              {props.children}
              <Show when={streaming()}><span class="ds-chat-msg__caret" aria-hidden="true" /></Show>
            </Show>
          </div>
          <Show when={props.meta}><div class="ds-chat-msg__meta">{props.meta}</div></Show>
        </div>
      </article>
    </Show>
  );
}

export interface ChatInputProps {
  /** Called with the trimmed text on Enter or Send, then the field clears. Blank text is never sent; a non-function reads as no handler. */
  onSend: (text: string) => void;
  /** While true the send button becomes a Stop button calling onStop, and Enter does not send. Default false; only boolean true counts. */
  busy?: boolean;
  /** Called by the Stop button; a non-function reads as no handler. */
  onStop?: () => void;
  /** Default "Send a message..."; a blank or non-string value reads as the default. */
  placeholder?: string;
  /** Accessible name of the field. Default "Message"; a blank or non-string value reads as the default. */
  label?: string;
}

/**
 * Message composer. Enter sends (not while an IME is composing), Shift+Enter inserts a newline. The field grows with
 * its text up to 160px, then scrolls.
 */
export function ChatInput(props: ChatInputProps) {
  let ta!: HTMLTextAreaElement;
  const [text, setText] = createSignal("");
  // border-box sizing: add the borders back so the last line isn't clipped.
  const fit = () => { ta.style.height = "auto"; ta.style.height = `${Math.min(ta.scrollHeight + ta.offsetHeight - ta.clientHeight, 160)}px`; };
  // Refit when the width changes too: a narrower window rewraps the text onto more lines.
  // Fit once on mount too: a narrow field wraps even its placeholder onto several lines, and without this
  // it would stay at the one-line CSS height (clipping the draft) until the first width change.
  onSettled(() => { fit(); return onWidthChange(ta, fit); });
  const busy = () => props.busy === true;
  const send = () => {
    const v = text().trim();
    if (!v || busy() || typeof props.onSend !== "function") return;
    props.onSend(v);
    setText(""); ta.value = ""; fit();
  };
  return (
    <form class="ds-chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <textarea
        ref={ta}
        class="ds-chat-input__field"
        rows={1}
        aria-label={named(props.label, "Message")}
        placeholder={named(props.placeholder, "Send a message...")}
        onInput={(e) => { setText(e.currentTarget.value); fit(); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
        }}
      />
      <Show
        when={busy()}
        fallback={<Button type="submit" size="sm" disabled={!text().trim()}>Send</Button>}
      >
        <Button type="button" size="sm" variant="secondary" onClick={() => { if (typeof props.onStop === "function") props.onStop(); }}>Stop</Button>
      </Show>
    </form>
  );
}
