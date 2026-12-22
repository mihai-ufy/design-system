import "./Scroller.css";
import { createSignal, onCleanup, onSettled, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";

export interface ScrollerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Scroll axis. Default "vertical"; any other value reads as "vertical". */
  orientation?: "vertical" | "horizontal";
  /**
   * Accessible name (`aria-label`) of the region, which is keyboard-focusable so it can be scrolled. An `aria-label`
   * of your own is dropped; `aria-labelledby` is passed on. A blank label drops the name too.
   */
  label?: string;
}

/**
 * Scroll container whose start and end edges fade out (a CSS mask) while content is hidden past them: `data-start`
 * and `data-end` are set on mount, on scroll and on resize. Other attributes go on the root `<div>`, except `role` and
 * `tabindex`, which stay "region" and 0.
 */
export function Scroller(props: ScrollerProps) {
  const rest = omit(props, "orientation", "label", "class", "children", "onScroll");
  const [edge, setEdge] = createSignal({ start: false, end: false });
  let el!: HTMLDivElement;
  let last: { start: boolean; end: boolean } | undefined;
  const orientation = () => (props.orientation === "horizontal" ? "horizontal" : "vertical");
  const horizontal = () => orientation() === "horizontal";
  const update = () => {
    if (!el) return;
    const [pos, size, view] = horizontal() ? [Math.abs(el.scrollLeft), el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
    // 1px of tolerance at both ends: sub-pixel rounding must not flicker a fade in and out.
    const next = { start: pos > 1, end: pos + view < size - 1 };
    if (last && last.start === next.start && last.end === next.end) return;
    last = next;
    setEdge(next);
  };
  onSettled(update);
  // Resizes (window, container, being hidden) change the overflow without a scroll event, and content arriving
  // (async rows, streamed text) grows it without resizing the box, so watch both the box and its children.
  let observer: ResizeObserver | undefined;
  let mutation: MutationObserver | undefined;
  onCleanup(() => { observer?.disconnect(); mutation?.disconnect(); });
  return (
    <div
      {...rest} ref={(e: HTMLDivElement) => {
        el = e;
        observer?.disconnect(); mutation?.disconnect();
        if (typeof ResizeObserver !== "undefined") { observer = new ResizeObserver(update); observer.observe(e); }
        if (typeof MutationObserver !== "undefined") { mutation = new MutationObserver(update); mutation.observe(e, { childList: true, subtree: true, characterData: true }); }
      }} tabindex="0" role="region" aria-label={props.label?.trim() ? props.label : undefined}
      class={["ds-scroller", `ds-scroller--${orientation()}`, props.class]}
      data-start={edge().start ? "" : undefined}
      data-end={edge().end ? "" : undefined}
      onScroll={(e) => { update(); callHandler(props.onScroll, e); }}
    >
      {props.children}
    </div>
  );
}
