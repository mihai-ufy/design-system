import "./Scroller.css";
import { createSignal, onCleanup, onSettled, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";

export interface ScrollerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal";
  /** Accessible name; the region is keyboard-focusable so it can be scrolled. */
  label?: string;
}

/** Scroll container with edge fade shadows that appear when more content is available. */
export function Scroller(props: ScrollerProps) {
  const rest = omit(props, "orientation", "label", "class", "children", "onScroll");
  const [edge, setEdge] = createSignal({ start: false, end: false });
  let el!: HTMLDivElement;
  const horizontal = () => props.orientation === "horizontal";
  const update = () => {
    const [pos, size, view] = horizontal() ? [Math.abs(el.scrollLeft), el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
    setEdge({ start: pos > 0, end: pos + view < size - 1 });
  };
  onSettled(update);
  // Resizes (window, container, being hidden) change the overflow without a scroll event.
  let observer: ResizeObserver | undefined;
  onCleanup(() => observer?.disconnect());
  return (
    <div
      {...rest} ref={(e: HTMLDivElement) => { el = e; if (typeof ResizeObserver !== "undefined") { observer = new ResizeObserver(update); observer.observe(e); } }} tabindex="0" role="region" aria-label={props.label}
      class={["ds-scroller", `ds-scroller--${props.orientation ?? "vertical"}`, props.class]}
      data-start={edge().start ? "" : undefined}
      data-end={edge().end ? "" : undefined}
      onScroll={(e) => { update(); callHandler(props.onScroll, e); }}
    >
      {props.children}
    </div>
  );
}
