import "./Carousel.css";
import { createContext, useContext, createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";

type Orientation = "horizontal" | "vertical";

interface CarouselCtx {
  orientation: () => Orientation;
  setViewport: (el: HTMLElement) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  canPrev: () => boolean;
  canNext: () => boolean;
  update: () => void;
}
const Ctx = createContext<CarouselCtx>();
const useCarousel = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("Carousel parts must be used inside <Carousel>");
  return c;
};

export interface CarouselProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: Orientation;
}

export function Carousel(props: CarouselProps) {
  const rest = omit(props, "orientation", "class", "children", "onKeyDown");
  const orientation = () => props.orientation ?? "horizontal";
  let viewport: HTMLElement | undefined;
  let ro: ResizeObserver | undefined;
  onCleanup(() => ro?.disconnect());
  const [canPrev, setCanPrev] = createSignal(false);
  const [canNext, setCanNext] = createSignal(false);

  const update = () => {
    if (!viewport) return;
    const v = orientation() === "vertical";
    const pos = v ? viewport.scrollTop : Math.abs(viewport.scrollLeft);
    const max = (v ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth);
    setCanPrev(pos > 1);
    setCanNext(pos < max - 1);
  };
  const by = (dir: 1 | -1) => {
    if (!viewport) return;
    if (orientation() !== "vertical" && getComputedStyle(viewport).direction === "rtl") dir = -dir as 1 | -1;
    const v = orientation() === "vertical";
    const size = v ? viewport.clientHeight : viewport.clientWidth;
    viewport.scrollBy(v ? { top: dir * size } : { left: dir * size });
  };
  const scrollPrev = () => by(-1);
  const scrollNext = () => by(1);

  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented) return;
    const v = orientation() === "vertical";
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const prev = v ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next = v ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === prev) { e.preventDefault(); scrollPrev(); }
    else if (e.key === next) { e.preventDefault(); scrollNext(); }
  };

  return (
    <Ctx value={{
      orientation, scrollPrev, scrollNext, canPrev, canNext, update,
      setViewport: (el) => {
        viewport = el; update();
        // The ref runs before layout; re-check once the viewport (and its slides) have a size.
        if (typeof ResizeObserver !== "undefined") { ro?.disconnect(); ro = new ResizeObserver(update); ro.observe(el); }
      },
    }}>
      <div
        role="region"
        aria-roledescription="carousel"
        {...rest}
        data-orientation={orientation()}
        class={["ds-carousel", `ds-carousel--${orientation()}`, props.class]}
        onKeyDown={onKeyDown}
      >
        {props.children}
      </div>
    </Ctx>
  );
}

export interface CarouselContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}

export function CarouselContent(props: CarouselContentProps) {
  const c = useCarousel();
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      ref={c.setViewport}
      tabindex={props.tabindex ?? 0}
      aria-live="polite"
      class={["ds-carousel__viewport", props.class]}
      onScroll={c.update}
    >
      {props.children}
    </div>
  );
}

export interface CarouselItemProps extends JSX.HTMLAttributes<HTMLDivElement> {}

export function CarouselItem(props: CarouselItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <div role="group" aria-roledescription="slide" {...rest} class={["ds-carousel__item", props.class]}>
      {props.children}
    </div>
  );
}

export interface CarouselButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {}

export function CarouselPrevious(props: CarouselButtonProps) {
  const c = useCarousel();
  const rest = omit(props, "class", "children");
  const v = () => c.orientation() === "vertical";
  return (
    <button
      type="button"
      aria-label="Previous slide"
      {...rest}
      disabled={props.disabled || !c.canPrev()}
      class={["ds-carousel__btn", "ds-carousel__btn--prev", props.class]}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) c.scrollPrev(); }}
    >
      {props.children ?? <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={v() ? "M4 10l4-4 4 4" : "M10 4L6 8l4 4"} /></svg>}
    </button>
  );
}

export function CarouselNext(props: CarouselButtonProps) {
  const c = useCarousel();
  const rest = omit(props, "class", "children");
  const v = () => c.orientation() === "vertical";
  return (
    <button
      type="button"
      aria-label="Next slide"
      {...rest}
      disabled={props.disabled || !c.canNext()}
      class={["ds-carousel__btn", "ds-carousel__btn--next", props.class]}
      onClick={(e) => { callHandler(props.onClick, e); if (!e.defaultPrevented) c.scrollNext(); }}
    >
      {props.children ?? <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={v() ? "M4 6l4 4 4-4" : "M6 4l4 4-4 4"} /></svg>}
    </button>
  );
}
