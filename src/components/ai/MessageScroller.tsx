import "./MessageScroller.css";
import { createSignal, onSettled, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface MessageScrollerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Follow new content while the reader is at the bottom. Scrolling away releases follow mode. Default true. */
  autoScroll?: boolean;
  /** Where the transcript opens. Default "end". */
  defaultScrollPosition?: "start" | "end";
  /** Pixels from the bottom still counted as "at the end". Default 24. */
  threshold?: number;
  /** Accessible name of the scrollable log. Default "Messages". */
  label?: string;
  /** Accessible name of the jump button. Default "Scroll to latest message". */
  buttonLabel?: string;
  /** Set while a reply streams so screen readers wait for the completed row. */
  busy?: boolean;
  /** Called when the reader moves away from / back to the end. */
  onAtEndChange?: (atEnd: boolean) => void;
}

/** Chat transcript container: sticks to the bottom as messages arrive and offers a "scroll to latest" button when scrolled away. */
export function MessageScroller(props: MessageScrollerProps) {
  const rest = omit(
    props, "autoScroll", "defaultScrollPosition", "threshold", "label", "buttonLabel", "busy",
    "onAtEndChange", "class", "children", "onScroll", "aria-label",
  );
  const [atEnd, setAtEnd] = createSignal(true);
  let el!: HTMLDivElement;
  let following = true;
  const threshold = () => props.threshold ?? 24;
  const distance = () => el.scrollHeight - el.scrollTop - el.clientHeight;
  const toEnd = () => { el.scrollTop = el.scrollHeight; };
  const sync = () => {
    const end = distance() <= threshold();
    following = end;
    if (end !== atEnd()) { setAtEnd(end); props.onAtEndChange?.(end); }
  };
  const content = () => { if (following && props.autoScroll !== false) toEnd(); };
  const jump = () => { following = true; toEnd(); sync(); el.focus({ preventScroll: true }); };

  onSettled(() => {
    if (props.defaultScrollPosition === "start") { el.scrollTop = 0; following = false; } else toEnd();
    sync();
    const mo = new MutationObserver(() => { content(); sync(); });
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { content(); sync(); }) : undefined;
    ro?.observe(el);
    return () => { mo.disconnect(); ro?.disconnect(); };
  });

  return (
    <div class={`ds-message-scroller ${props.class ?? ""}`.trim()}>
      <div
        {...rest} ref={el} tabindex="0" role="log"
        aria-label={props.label ?? props["aria-label"] ?? "Messages"}
        aria-live="polite" aria-relevant="additions"
        aria-busy={props.busy ? "true" : undefined}
        class="ds-message-scroller__viewport"
        data-at-end={atEnd() ? "" : undefined}
        onScroll={(e) => { sync(); const h = props.onScroll; if (typeof h === "function") h(e); }}
      >
        {props.children}
      </div>
      <button
        type="button" class="ds-message-scroller__button"
        data-active={atEnd() ? "false" : "true"}
        tabindex={atEnd() ? "-1" : undefined}
        inert={atEnd()}
        aria-label={props.buttonLabel ?? "Scroll to latest message"}
        onClick={jump}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" /></svg>
      </button>
    </div>
  );
}
