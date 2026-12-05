import { createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { LoadingDots } from "../LoadingDots";
import { onWidthChange } from "../onWidthChange";
import "./Chat.css";

export interface ChatProps {
  /** Accessible name for the conversation log. */
  label?: string;
  /** Pixel distance from the bottom within which the thread is considered "at bottom". */
  threshold?: number;
  /** Height of the scroll viewport (CSS value). */
  height?: string;
  class?: string;
  children?: JSX.Element;
  /** Pinned below the thread, e.g. a ChatInput. */
  footer?: JSX.Element;
}

/**
 * Conversation thread. Sticks to the bottom while content grows (streaming),
 * but stops following as soon as the user scrolls up, offering a "Jump to latest" button.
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
  const isNear = () => distance() <= (props.threshold ?? 32);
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
    <section class={["ds-chat", props.class]} style={{ "--ds-chat-height": props.height ?? "28rem" }}>
      <div class="ds-chat__frame">
        <div
          ref={viewport}
          class="ds-chat__viewport"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label={props.label ?? "Conversation"}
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
  role: "user" | "assistant" | "system";
  /** Display name used for the avatar. */
  name?: string;
  /** Shows typing dots (assistant is preparing a reply) when there is no content yet. */
  streaming?: boolean;
  /** Footer slot, e.g. timestamp or actions. */
  meta?: JSX.Element;
  children?: JSX.Element;
}

export function ChatMessage(props: ChatMessageProps) {
  const name = () => props.name ?? (props.role === "user" ? "You" : "Assistant");
  return (
    <Show
      when={props.role !== "system"}
      fallback={<div class="ds-chat-msg ds-chat-msg--system">{props.children}</div>}
    >
      <article class={["ds-chat-msg", `ds-chat-msg--${props.role}`]} aria-label={`${name()} message`} aria-busy={props.streaming ? "true" : undefined}>
        <Avatar name={name()} size="sm" />
        <div class="ds-chat-msg__main">
          <div class="ds-chat-msg__bubble">
            <Show when={props.children} fallback={<LoadingDots size="sm" label="Assistant is typing" />}>
              {props.children}
              <Show when={props.streaming}><span class="ds-chat-msg__caret" aria-hidden="true" /></Show>
            </Show>
          </div>
          <Show when={props.meta}><div class="ds-chat-msg__meta">{props.meta}</div></Show>
        </div>
      </article>
    </Show>
  );
}

export interface ChatInputProps {
  onSend: (text: string) => void;
  /** While true the send button becomes a Stop button calling onStop. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  label?: string;
}

/** Message composer. Enter sends, Shift+Enter inserts a newline. */
export function ChatInput(props: ChatInputProps) {
  let ta!: HTMLTextAreaElement;
  const [text, setText] = createSignal("");
  // border-box sizing: add the borders back so the last line isn't clipped.
  const fit = () => { ta.style.height = "auto"; ta.style.height = `${Math.min(ta.scrollHeight + ta.offsetHeight - ta.clientHeight, 160)}px`; };
  // Refit when the width changes too: a narrower window rewraps the text onto more lines.
  onSettled(() => onWidthChange(ta, fit));
  const send = () => {
    const v = text().trim();
    if (!v || props.busy) return;
    props.onSend(v);
    setText(""); ta.value = ""; fit();
  };
  return (
    <form class="ds-chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <textarea
        ref={ta}
        class="ds-chat-input__field"
        rows={1}
        aria-label={props.label ?? "Message"}
        placeholder={props.placeholder ?? "Send a message..."}
        onInput={(e) => { setText(e.currentTarget.value); fit(); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
        }}
      />
      <Show
        when={props.busy}
        fallback={<Button type="submit" size="sm" disabled={!text().trim()}>Send</Button>}
      >
        <Button type="button" size="sm" variant="secondary" onClick={props.onStop}>Stop</Button>
      </Show>
    </form>
  );
}
