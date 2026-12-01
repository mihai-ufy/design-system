import "./Carousel.css";
import { createContext, useContext, createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";

type Orientation = "horizontal" | "vertical";

interface CarouselCtx {
  orientation: () => Orientation;
  setViewport: (el: HTMLElement) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  canPrev: () => boolean;
  canNext: () => boolean;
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
  const [canPrev, setCanPrev] = createSignal(false);
  const [canNext, setCanNext] = createSignal(false);
  const [status, setStatus] = createSignal("");
  // Where a button/key scroll is heading. Rapid presses step on from here instead of from the
  // mid-animation position, so N fast clicks move exactly N pages and land on a slide.
  let target: number | undefined;
  // The slide that target belongs to ("end" = the end of the range), to re-aim after a resize.
  let targetSlide: number | "end" = 0;
  let idle: ReturnType<typeof setTimeout> | undefined;
  const observers: { disconnect(): void }[] = [];
  onCleanup(() => { clearTimeout(idle); observers.forEach((o) => o.disconnect()); });

  const vertical = () => orientation() === "vertical";
  const rtl = (el: Element) => !vertical() && getComputedStyle(el).direction === "rtl";
  const pos = (vp: HTMLElement) => (vertical() ? vp.scrollTop : Math.abs(vp.scrollLeft));
  const max = (vp: HTMLElement) =>
    Math.max(0, vertical() ? vp.scrollHeight - vp.clientHeight : vp.scrollWidth - vp.clientWidth);
  const slides = (vp: HTMLElement) => [...vp.children].filter((el) => el.classList.contains("ds-carousel__item"));
  /** Scroll offset at which each slide starts, clamped to the scroll range. */
  const starts = (vp: HTMLElement) => {
    const box = vp.getBoundingClientRect(), p = pos(vp), m = max(vp), isRtl = rtl(vp);
    return slides(vp).map((el) => {
      const r = el.getBoundingClientRect();
      const off = vertical() ? r.top - box.top - vp.clientTop
        : isRtl ? box.right - vp.clientLeft - r.right : r.left - box.left - vp.clientLeft;
      return Math.min(m, Math.max(0, Math.round(off + p)));
    });
  };

  const release = () => { clearTimeout(idle); target = undefined; };
  const scrollTo = (vp: HTMLElement, to: number, instant = false) => {
    const m = max(vp);
    target = to;
    targetSlide = to >= m - 1 && m > 0 ? "end" : Math.max(0, starts(vp).indexOf(to));
    clearTimeout(idle);
    idle = setTimeout(() => { release(); update(); }, 400);
    vp.scrollTo({ [vertical() ? "top" : "left"]: !vertical() && rtl(vp) ? -to : to, ...(instant && { behavior: "instant" }) });
    update();
  };
  const update = () => {
    if (!viewport) return;
    const p = target ?? pos(viewport), m = max(viewport);
    setCanPrev(p > 1);
    setCanNext(p < m - 1);
    const all = slides(viewport);
    all.forEach((el, i) => {
      if (!el.hasAttribute("aria-label") || el.hasAttribute("data-auto-label")) {
        el.setAttribute("aria-label", `${i + 1} of ${all.length}`);
        el.setAttribute("data-auto-label", "");
      }
    });
    const s = starts(viewport);
    if (!s.length) return setStatus("");
    let current = 0;
    s.forEach((x, i) => { if (Math.abs(x - p) < Math.abs(s[current] - p)) current = i; });
    setStatus(`Slide ${current + 1} of ${s.length}`);
  };

  /** Page by one viewport: to the furthest slide start within a viewport, but at least one slide. */
  const go = (dir: 1 | -1, edge = false) => {
    const vp = viewport;
    if (!vp) return;
    const from = target ?? pos(vp), m = max(vp), size = vertical() ? vp.clientHeight : vp.clientWidth;
    const points = [...new Set([0, ...starts(vp), m])].sort((a, b) => a - b);
    let to: number | undefined;
    if (edge) to = dir > 0 ? m : 0;
    else if (dir > 0) {
      const ahead = points.filter((x) => x > from + 1);
      if (ahead.length) to = Math.max(ahead[0], ...ahead.filter((x) => x <= from + size + 1));
    } else {
      const behind = points.filter((x) => x < from - 1);
      if (behind.length) to = Math.min(behind[behind.length - 1], ...behind.filter((x) => x >= from - size - 1));
    }
    if (to !== undefined && Math.abs(to - from) > 1) scrollTo(vp, to);
  };
  const scrollPrev = () => go(-1);
  const scrollNext = () => go(1);

  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element }) => {
    (props.onKeyDown as any)?.(e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const t = e.target;
    // Only the viewport, a slide itself and our own buttons navigate. Keys from controls inside slides
    // (inputs, sliders, menus) and from popups portalled out of the carousel are theirs to handle.
    const own = t === viewport || (t.parentElement === viewport && t.classList.contains("ds-carousel__item")) ||
      (t.classList.contains("ds-carousel__btn") && t.closest(".ds-carousel") === e.currentTarget);
    if (!own) return;
    const v = vertical();
    const isRtl = rtl(e.currentTarget);
    const prev = v ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft";
    const next = v ? "ArrowDown" : isRtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === prev) { e.preventDefault(); go(-1); }
    else if (e.key === next) { e.preventDefault(); go(1); }
    else if (t === viewport && (e.key === "Home" || e.key === "End")) { e.preventDefault(); go(e.key === "Home" ? -1 : 1, true); }
  };

  const setViewport = (el: HTMLElement) => {
    viewport = el;
    // The ref runs before the slides are appended: label them once they are in.
    queueMicrotask(update);
    const onScroll = () => {
      if (target !== undefined) {
        // Arrived: hand control back. Otherwise keep the in-flight target alive while it moves.
        if (Math.abs(pos(el) - target) <= 1) release();
        else { clearTimeout(idle); idle = setTimeout(() => { release(); update(); }, 150); }
      }
      update();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", () => { release(); update(); });
    // The user grabbed the scroller (wheel, touch, scrollbar): their position wins over ours.
    // Update too: if the pointer cancels the scroll before it starts, no scroll event will.
    for (const type of ["wheel", "touchstart", "pointerdown"]) el.addEventListener(type, () => { release(); update(); }, { passive: true });
    // Keyboard focus moving into a slide that is cut off: bring that whole slide into view.
    el.addEventListener("focusin", (e) => {
      const slide = (e.target as Element).closest(".ds-carousel__item");
      if (!slide || slide.parentElement !== el) return;
      const s = slide.getBoundingClientRect(), b = el.getBoundingClientRect();
      const inView = vertical() ? s.top >= b.top - 1 && s.bottom <= b.bottom + 1 : s.left >= b.left - 1 && s.right <= b.right + 1;
      if (inView) return;
      scrollTo(el, starts(el)[slides(el).indexOf(slide)]);
    });
    // The ref runs before layout; re-check once the viewport (and its slides) have a size,
    // and whenever slides are added or removed.
    if (typeof ResizeObserver !== "undefined") {
      // A resize mid-scroll leaves the old pixel target between slides (Chrome won't re-snap after a
      // programmatic smooth scroll), so re-aim at the same slide in the new layout.
      const ro = new ResizeObserver(() => {
        if (target === undefined) return update();
        const to = targetSlide === "end" ? max(el) : starts(el)[targetSlide] ?? max(el);
        scrollTo(el, to, true);
      });
      ro.observe(el);
      observers.push(ro);
    }
    if (typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(() => update());
      mo.observe(el, { childList: true });
      observers.push(mo);
    }
  };

  return (
    <Ctx value={{ orientation, scrollPrev, scrollNext, canPrev, canNext, setViewport }}>
      <div
        role="region"
        aria-roledescription="carousel"
        {...rest}
        data-orientation={orientation()}
        class={["ds-carousel", `ds-carousel--${orientation()}`, props.class]}
        onKeyDown={onKeyDown as any}
      >
        {props.children}
        <span class="ds-carousel__status" aria-live="polite" aria-atomic="true">{status()}</span>
      </div>
    </Ctx>
  );
}

export interface CarouselContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}

export function CarouselContent(props: CarouselContentProps) {
  const c = useCarousel();
  const rest = omit(props, "class", "children", "ref");
  return (
    <div
      {...rest}
      ref={(el: HTMLDivElement) => { c.setViewport(el); (props.ref as any)?.(el); }}
      tabindex={props.tabindex ?? 0}
      class={["ds-carousel__viewport", props.class]}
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

function CarouselButton(props: CarouselButtonProps & { side: "prev" | "next" }) {
  const c = useCarousel();
  const rest = omit(props, "class", "children", "side", "onClick");
  const prev = props.side === "prev";
  // aria-disabled rather than disabled at the ends: a focused button keeps focus when it runs out of
  // slides (a disabled one would drop focus to <body> mid key-mash).
  const atEnd = () => !(prev ? c.canPrev() : c.canNext());
  const icon = () => c.orientation() === "vertical" ? (prev ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4") : prev ? "M10 4L6 8l4 4" : "M6 4l4 4-4 4";
  return (
    <button
      type="button"
      aria-label={prev ? "Previous slide" : "Next slide"}
      {...rest}
      aria-disabled={atEnd() ? "true" : undefined}
      class={["ds-carousel__btn", `ds-carousel__btn--${props.side}`, props.class]}
      onClick={(e: any) => {
        (props.onClick as any)?.(e);
        if (!e.defaultPrevented && !atEnd()) prev ? c.scrollPrev() : c.scrollNext();
      }}
    >
      {props.children ?? <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={icon()} /></svg>}
    </button>
  );
}

export function CarouselPrevious(props: CarouselButtonProps) {
  return <CarouselButton {...props} side="prev" />;
}

export function CarouselNext(props: CarouselButtonProps) {
  return <CarouselButton {...props} side="next" />;
}
