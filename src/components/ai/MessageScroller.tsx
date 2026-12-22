import "./MessageScroller.css";
import { createSignal, onSettled, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { arrowDown } from "../../icons/glyphs";
import { callHandler } from "../callHandler";

/** A non-blank string, else the fallback: a blank or non-string name would leave the log or the button unnamed. */
const named = (v: unknown, fallback: string): string => (typeof v === "string" && v.trim() ? v : fallback);

/** A non-blank string class, or undefined: a blank or non-string class stringified into the class list (`class={123}`). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

export interface MessageScrollerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /**
   * Follow new content while the reader is at the bottom: added rows, streamed text and content growing in place (an
   * image loading). Scrolling away releases follow mode; the jump button re-engages it. Default true.
   */
  autoScroll?: boolean;
  /** Where the transcript opens. With "start", also set autoScroll={false}, or new rows pull a log that still fits to the end. Default "end". */
  defaultScrollPosition?: "start" | "end";
  /** Pixels from the bottom still counted as "at the end". Default 24; a negative or non-finite value reads as the default. */
  threshold?: number;
  /** Accessible name of the scrollable log; a blank value falls through to an aria-label attribute, then to the default. Default "Messages". */
  label?: string;
  /** Accessible name of the jump button; a blank value reads as the default. Default "Scroll to latest message". */
  buttonLabel?: string;
  /** Sets aria-busy on the log while a reply streams, so screen readers wait for the completed row. Default false. */
  busy?: boolean;
  /**
   * Called with false when the log leaves the end (scrolled up, content grew with autoScroll off, or it opened at the
   * start of a long transcript) and with true when it is back. The viewport carries `data-at-end` while at the end.
   */
  onAtEndChange?: (atEnd: boolean) => void;
}

/**
 * Chat transcript container: sticks to the bottom as messages arrive and offers a "scroll to latest" button when scrolled away.
 * It fills its parent's height. `class` goes on the outer wrapper; `ref` and the other HTML attributes go to the
 * scrollable viewport (`role="log"`), whose role, tabindex and live-region attributes are fixed. The rows sit in a flex
 * column with a gap. The jump button moves focus to the log.
 */
export function MessageScroller(props: MessageScrollerProps) {
  const rest = omit(
    props, "autoScroll", "defaultScrollPosition", "threshold", "label", "buttonLabel", "busy",
    "onAtEndChange", "class", "children", "onScroll", "aria-label", "ref",
  );
  const [atEnd, setAtEnd] = createSignal(true);
  let el!: HTMLDivElement;
  let inner!: HTMLDivElement;
  let button!: HTMLButtonElement;
  let following = true;
  // A NaN or negative threshold never counts as at the end (new rows stop following), and Infinity always does
  // (history gets yanked to the end), so only a finite non-negative value counts.
  const threshold = () => (typeof props.threshold === "number" && Number.isFinite(props.threshold) && props.threshold >= 0 ? props.threshold : 24);
  const distance = () => el.scrollHeight - el.scrollTop - el.clientHeight;
  const toEnd = () => { el.scrollTop = el.scrollHeight; };
  const sync = () => {
    const end = distance() <= threshold();
    following = end;
    if (end !== atEnd()) {
      // At the end the button hides (inert); if it had focus (the log was scrolled to the end some other way), focus
      // goes to the log rather than to the top of the page.
      if (end && document.activeElement === button) el.focus({ preventScroll: true });
      setAtEnd(end); if (typeof props.onAtEndChange === "function") props.onAtEndChange(end);
    }
  };
  const content = () => { if (following && props.autoScroll !== false) toEnd(); };
  const jump = () => { following = true; toEnd(); sync(); el.focus({ preventScroll: true }); };

  onSettled(() => {
    if (props.defaultScrollPosition === "start") { el.scrollTop = 0; following = false; } else toEnd();
    sync();
    const mo = new MutationObserver(() => { content(); sync(); });
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { content(); sync(); }) : undefined;
    // The viewport's own size (window resize) and the content's size (an image or embed finishing
    // loading grows the log without any DOM mutation).
    ro?.observe(el);
    ro?.observe(inner);
    return () => { mo.disconnect(); ro?.disconnect(); };
  });

  return (
    <div class={["ds-message-scroller", cleanClass(props.class)]}>
      <div
        {...rest} ref={[(e: HTMLDivElement) => { el = e; }, props.ref]} tabindex="0" role="log"
        aria-label={named(props.label, named(props["aria-label"], "Messages"))}
        aria-live="polite" aria-relevant="additions"
        aria-busy={props.busy === true ? "true" : undefined}
        class="ds-message-scroller__viewport"
        data-at-end={atEnd() ? "" : undefined}
        onScroll={(e) => { sync(); callHandler(props.onScroll, e); }}
      >
        <div ref={inner} class="ds-message-scroller__content">{props.children}</div>
      </div>
      <button
        ref={button} type="button" class="ds-message-scroller__button"
        data-active={atEnd() ? "false" : "true"}
        tabindex={atEnd() ? "-1" : undefined}
        inert={atEnd()}
        aria-label={named(props.buttonLabel, "Scroll to latest message")}
        onClick={jump}
      >
        <Icon name="arrow-down" fallback={arrowDown} size="sm" />
      </button>
    </div>
  );
}
