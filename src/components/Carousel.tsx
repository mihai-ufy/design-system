import "./Carousel.css";
import { createContext, useContext, createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronDown, chevronLeft, chevronRight, chevronUp } from "../icons/glyphs";
import { callHandler } from "./callHandler";
import { isRtl } from "./roving";

/** A class value with no degenerate entries: only a non-blank string counts. A number such as `class={123}` draws no class at all. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
/** A non-blank string, or undefined: a blank or non-string `id`, `title` or `aria-label` draws nothing. */
const usable = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

type Orientation = "horizontal" | "vertical";

interface CarouselCtx {
  orientation: () => Orientation;
  setViewport: (el: HTMLElement) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  canPrev: () => boolean;
  canNext: () => boolean;
}
const Ctx = /* @__PURE__ */ createContext<CarouselCtx>();
const useCarousel = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("Carousel parts must be used inside <Carousel>");
  return c;
};

export interface CarouselProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Scroll axis; also picks the arrow keys (Left/Right, mirrored in RTL, or Up/Down). Default "horizontal"; any other value reads as "horizontal". */
  orientation?: Orientation;
}

export function Carousel(props: CarouselProps) {
  const rest = omit(props, "orientation", "class", "children", "onKeyDown");
  // Unknown orientations have no stylesheet rule, so they would draw unpositioned buttons; read them as the default.
  const orientation = (): Orientation => (props.orientation === "vertical" ? "vertical" : "horizontal");
  let viewport: HTMLElement | undefined;
  const [canPrev, setCanPrev] = createSignal(false);
  const [canNext, setCanNext] = createSignal(false);
  const [status, setStatus] = createSignal("");
  // Where a button/key scroll is heading. Rapid presses step on from here instead of from the
  // mid-animation position, so N fast clicks move exactly N pages and land on a slide.
  let target: number | undefined;
  // The slide that target belongs to, or that the scroller rests on ("end" = the end of the range), to re-aim at
  // after a resize.
  let targetSlide: number | "end" = 0;
  let idle: ReturnType<typeof setTimeout> | undefined;
  const observers: { disconnect(): void }[] = [];
  onCleanup(() => { clearTimeout(idle); observers.forEach((o) => o.disconnect()); });

  const vertical = () => orientation() === "vertical";
  const rtl = (el: Element) => !vertical() && isRtl(el);
  const pos = (vp: HTMLElement) => (vertical() ? vp.scrollTop : Math.abs(vp.scrollLeft));
  const max = (vp: HTMLElement) =>
    Math.max(0, vertical() ? vp.scrollHeight - vp.clientHeight : vp.scrollWidth - vp.clientWidth);
  const slides = (vp: HTMLElement) => [...vp.children].filter((el) => el.classList.contains("ds-carousel__item"));
  /** Scroll offset at which each slide starts, clamped to the scroll range. */
  const starts = (vp: HTMLElement) => {
    const box = vp.getBoundingClientRect(), p = pos(vp), m = max(vp), flip = rtl(vp);
    return slides(vp).map((el) => {
      const r = el.getBoundingClientRect();
      const off = vertical() ? r.top - box.top - vp.clientTop
        : flip ? box.right - vp.clientLeft - r.right : r.left - box.left - vp.clientLeft;
      return Math.min(m, Math.max(0, Math.round(off + p)));
    });
  };

  const release = () => { clearTimeout(idle); target = undefined; };
  /** The slide whose start is nearest `p`. */
  const nearest = (s: number[], p: number) => s.reduce((best, x, i) => (Math.abs(x - p) < Math.abs(s[best] - p) ? i : best), 0);
  // Scrolling has finished (or the user took over): drop the pending target, note the slide it rests on and sync
  // the controls.
  const settle = () => {
    release();
    if (viewport) { const p = pos(viewport), m = max(viewport); targetSlide = m > 0 && p >= m - 1 ? "end" : nearest(starts(viewport), p); }
    update();
  };
  const scrollTo = (vp: HTMLElement, to: number, instant = false) => {
    const m = max(vp);
    target = to;
    targetSlide = to >= m - 1 && m > 0 ? "end" : Math.max(0, starts(vp).indexOf(to));
    clearTimeout(idle);
    idle = setTimeout(settle, 400);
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
      if (!el.getAttribute("aria-label")?.trim() || el.hasAttribute("data-auto-label")) {
        el.setAttribute("aria-label", `${i + 1} of ${all.length}`);
        el.setAttribute("data-auto-label", "");
      }
    });
    const s = starts(viewport);
    if (!s.length) return setStatus("");
    setStatus(`Slide ${nearest(s, p) + 1} of ${s.length}`);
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
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const t = e.target;
    // Only the viewport, a slide itself and our own buttons navigate. Keys from controls inside slides
    // (inputs, sliders, menus) and from popups portalled out of the carousel are theirs to handle.
    const own = t === viewport || (t.parentElement === viewport && t.classList.contains("ds-carousel__item")) ||
      (t.classList.contains("ds-carousel__btn") && t.closest(".ds-carousel") === e.currentTarget);
    if (!own) return;
    const v = vertical();
    const flip = rtl(e.currentTarget);
    const prev = v ? "ArrowUp" : flip ? "ArrowRight" : "ArrowLeft";
    const next = v ? "ArrowDown" : flip ? "ArrowLeft" : "ArrowRight";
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
        else { clearTimeout(idle); idle = setTimeout(settle, 150); }
      }
      update();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", settle);
    // The user grabbed the scroller (wheel, touch, scrollbar): their position wins over ours.
    // Update too: if the pointer cancels the scroll before it starts, no scroll event will.
    for (const type of ["wheel", "touchstart", "pointerdown"]) el.addEventListener(type, settle, { passive: true });
    // Focus (Tab or a click) moving into a slide that is cut off: bring that whole slide into view.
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
      // A resize leaves the old pixel offset between slides: mid-scroll (Chrome won't re-snap after a programmatic
      // smooth scroll) and at rest (Chrome usually re-snaps, but not always). Re-aim at the same slide in the new
      // layout, unless the browser already has.
      const ro = new ResizeObserver(() => {
        const to = targetSlide === "end" ? max(el) : starts(el)[targetSlide] ?? max(el);
        if (target === undefined && Math.abs(pos(el) - to) <= 1) return update();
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
        {...rest}
        // Explicit after `rest`: a forwarded role, orientation, blank id/title/aria-label or degenerate class never overrides the computed ones.
        role="region"
        aria-roledescription="carousel"
        data-orientation={orientation()}
        id={usable(props.id)}
        title={usable(props.title)}
        aria-label={usable(props["aria-label"])}
        class={["ds-carousel", `ds-carousel--${orientation()}`, cleanClass(props.class)]}
        onKeyDown={onKeyDown}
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
      ref={[c.setViewport, props.ref]}
      tabindex={props.tabindex ?? 0}
      id={usable(props.id)}
      title={usable(props.title)}
      aria-label={usable(props["aria-label"])}
      class={["ds-carousel__viewport", cleanClass(props.class)]}
    >
      {props.children}
    </div>
  );
}

export interface CarouselItemProps extends JSX.HTMLAttributes<HTMLDivElement> {}

export function CarouselItem(props: CarouselItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      // Explicit after `rest`: a forwarded role, blank aria-label or degenerate class never overrides the slide's own.
      // A blank aria-label draws nothing, so update() still gives the slide its "n of m" label.
      role="group"
      aria-roledescription="slide"
      id={usable(props.id)}
      title={usable(props.title)}
      aria-label={usable(props["aria-label"])}
      class={["ds-carousel__item", cleanClass(props.class)]}
    >
      {props.children}
    </div>
  );
}

export interface CarouselButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {}

const ARROW_GLYPHS = { "chevron-up": chevronUp, "chevron-down": chevronDown, "chevron-left": chevronLeft, "chevron-right": chevronRight };

function CarouselButton(props: CarouselButtonProps & { side: "prev" | "next" }) {
  const c = useCarousel();
  const rest = omit(props, "class", "children", "side", "onClick");
  const prev = props.side === "prev";
  // aria-disabled rather than disabled at the ends: a focused button keeps focus when it runs out of
  // slides (a disabled one would drop focus to <body> mid key-mash).
  const atEnd = () => !(prev ? c.canPrev() : c.canNext());
  const icon = () => c.orientation() === "vertical" ? (prev ? "chevron-up" : "chevron-down") : prev ? "chevron-left" : "chevron-right";
  return (
    <button
      {...rest}
      // Explicit after `rest`: a forwarded `type` never turns the pager into a form submit, a blank
      // `aria-label` keeps the default name, and only boolean `true` disables (a string "false" must not).
      type="button"
      aria-label={usable(props["aria-label"]) ?? (prev ? "Previous slide" : "Next slide")}
      disabled={props.disabled === true}
      id={usable(props.id)}
      title={usable(props.title)}
      aria-disabled={atEnd() ? "true" : undefined}
      class={["ds-carousel__btn", `ds-carousel__btn--${props.side}`, cleanClass(props.class)]}
      onClick={(e: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
        callHandler(props.onClick, e);
        if (!e.defaultPrevented && !atEnd()) prev ? c.scrollPrev() : c.scrollNext();
      }}
    >
      {props.children ?? <Icon name={icon()} fallback={ARROW_GLYPHS[icon()]} size="sm" />}
    </button>
  );
}

export function CarouselPrevious(props: CarouselButtonProps) {
  return <CarouselButton {...props} side="prev" />;
}

export function CarouselNext(props: CarouselButtonProps) {
  return <CarouselButton {...props} side="next" />;
}
