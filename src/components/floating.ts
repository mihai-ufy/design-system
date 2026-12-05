import { createEffect } from "solid-js";
import type { Direction } from "./Direction";

/**
 * Anchored positioning for every floating part (tooltips, hover cards, popovers, menus, Select's list), with no
 * dependency: `position: fixed`, so an ancestor's `overflow` does not clip it; flips to the other side and shifts along
 * it to stay 8px inside the viewport. Sets `--ds-floating-transform-origin` on the floating element: the side and corner
 * it grows from (the one facing the anchor).
 *
 * The geometry is Floating UI's (`@floating-ui/dom`, MIT, which this replaces): `offset`, `flip` (alignment first, then
 * the other side, else the best fit), `shift` on the main axis, `size` and `arrow`, run in that order with the same
 * resets, so positions match it. Not carried over: iframes, shadow roots (containing blocks, clipping and scrolling
 * past one), top-layer elements and the `<body>` scrollbar-gutter heuristic.
 */
export type Side = "top" | "right" | "bottom" | "left";
export type Placement = Side | `${Side}-start` | `${Side}-end`;

/** A box to anchor to instead of an element (ContextMenu anchors at the pointer); `contextElement` is watched for moves. */
export interface VirtualElement {
  getBoundingClientRect(): DOMRect;
  contextElement?: Element;
}

export interface FloatOptions {
  /** Physical placement (resolve logical `start`/`end` first); `-start`/`-end` alignments follow the element's `dir`. */
  placement: Placement;
  /** Distance from the anchor, in px. */
  gutter: number;
  /** Offset along the anchor's edge, in px (a submenu lines its first item up with its trigger). */
  alignOffset?: number;
  dir: Direction;
  /** An arrow element inside the floating one, kept pointing at the anchor's centre; `data-side` says which side it is on. */
  arrow?: HTMLElement;
  /**
   * Sets `--ds-floating-available-height` (room left on the chosen side, within 8px of the viewport) and
   * `--ds-floating-anchor-width` on the floating element, for lists that cap their height or match the trigger.
   */
  fit?: boolean;
  /** Called with the placement actually used (after flipping). */
  onPlacement?: (placement: Placement) => void;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
/** Distance kept from the viewport's (and clipping ancestors') edges, in px. */
const PADDING = 8;
/** The arrow stays this far from the floating element's corners. */
const ARROW_PADDING = 4;

interface Size { width: number; height: number }
interface Rect extends Size { x: number; y: number }
type Edges = Record<Side, number>;

const parts = (p: Placement) => p.split("-") as [Side, ("start" | "end")?];
/** Above or below the anchor, so aligned along x. */
const vertical = (side: Side) => side === "top" || side === "bottom";

/** CSS width and height, or the (whole-pixel) offset size when they disagree, as Floating UI measures. */
function measure(el: HTMLElement): Size & { whole?: boolean } {
  const css = getComputedStyle(el);
  const width = parseFloat(css.width) || 0, height = parseFloat(css.height) || 0;
  return Math.round(width) !== el.offsetWidth || Math.round(height) !== el.offsetHeight
    ? { width: el.offsetWidth, height: el.offsetHeight, whole: true }
    : { width, height };
}

/** How much `el` is scaled by transforms (its own and its ancestors'). */
function scale(el: HTMLElement, r = el.getBoundingClientRect()) {
  const m = measure(el), round = m.whole ? Math.round : Number;
  return [round(r.width) / m.width || 1, round(r.height) / m.height || 1];
}

/** Whether `css` makes its element the containing block of `position: fixed` descendants. */
function containsFixed(css: CSSStyleDeclaration, webkit: boolean) {
  return ["transform", "translate", "scale", "rotate", "perspective"].some((k) => (css[k as "transform"] || "none") !== "none")
    || (css.containerType || "normal") !== "normal"
    || (!webkit && ((css.backdropFilter || "none") !== "none" || (css.filter || "none") !== "none"))
    || /transform|translate|scale|rotate|perspective|filter/.test(css.willChange || "")
    || /paint|layout|strict|content/.test(css.contain || "");
}

/** Where `p` puts a floating box of size `f` against `r`, before any adjustment. */
function base(r: Rect, f: Size, p: Placement, rtl: boolean) {
  const [side, align] = parts(p);
  let x = r.x + r.width / 2 - f.width / 2, y = r.y + r.height / 2 - f.height / 2;
  if (side === "top") y = r.y - f.height;
  else if (side === "bottom") y = r.y + r.height;
  else if (side === "left") x = r.x - f.width;
  else x = r.x + r.width;
  if (align) {
    const sign = (align === "end" ? 1 : -1) * (rtl && vertical(side) ? -1 : 1);
    if (vertical(side)) x += (sign * (r.width - f.width)) / 2;
    else y += (sign * (r.height - f.height)) / 2;
  }
  return { x, y };
}

/** The other alignment, then the other side with each alignment. */
function fallbacks(p: Placement): Placement[] {
  const [side, align] = parts(p);
  if (!align) return [OPPOSITE[side]];
  const other = align === "start" ? "end" : "start";
  return [`${side}-${other}`, `${OPPOSITE[side]}-${align}`, `${OPPOSITE[side]}-${other}`];
}

/** The edges across the placement that its alignment tends to overflow first, that one first. */
function alignmentSides(p: Placement, r: Rect, f: Size, rtl: boolean): [Side, Side] {
  const [side, align] = parts(p);
  let s: Side = vertical(side) ? (align === (rtl ? "end" : "start") ? "right" : "left") : align === "start" ? "bottom" : "top";
  if (vertical(side) ? r.width > f.width : r.height > f.height) s = OPPOSITE[s];
  return [s, OPPOSITE[s]];
}

/**
 * Positions a floating element of the current size of `el` next to `ref` inside `clip` (both in the coordinates of
 * `el`'s containing block; `clip` already inset by the padding). Mirrors Floating UI's computePosition with offset,
 * flip, shift and then size or arrow.
 */
function compute(ref: Rect, clip: Edges, el: HTMLElement, o: FloatOptions, rtl: boolean) {
  const order = [o.placement, ...fallbacks(o.placement)];
  const tip = o.arrow?.clientHeight ? o.arrow.clientHeight / 2 : 0;
  let f = measure(el), p = o.placement, x = 0, y = 0;
  /** Flip: index of the placement being tried, and the overflows of those it moved on from. */
  let index = 0, tried: [Placement, number[]][] = [];
  /** Arrow: its offset along the edge once placed, and the shift it gave the element to reach a small anchor. */
  let arrowAt: { x?: number; y?: number } | undefined, alignShift = 0;
  let resets = 50, recompute = true;
  /** How far each edge sticks out of `clip` (negative: room left). */
  const overflow = (): Edges => ({ top: clip.top - y, bottom: y + f.height - clip.bottom, left: clip.left - x, right: x + f.width - clip.right });
  for (;;) {
    if (recompute) ({ x, y } = base(ref, f, p, rtl));
    recompute = true;
    const [side, align] = parts(p), v = vertical(side);

    // offset; flip. Both stand down once the arrow has shifted the element (it re-runs the rest).
    if (!alignShift) {
      const main = (o.gutter + tip) * (side === "top" || side === "left" ? -1 : 1);
      const cross = align && o.alignOffset != null ? (align === "end" ? -o.alignOffset : o.alignOffset) * (rtl && v ? -1 : 1) : 0;
      if (v) { x += cross; y += main; } else { x += main; y += cross; }

      const ov = overflow(), [a, b] = alignmentSides(p, ref, f, rtl);
      const overflows = [ov[side], ov[a], ov[b]];
      const list: [Placement, number[]][] = [...tried, [p, overflows]];
      if (overflows.some((n) => n > 0)) {
        const next = order[index + 1];
        if (next) {
          index++;
          tried = list;
          if (resets-- > 0) { p = next; continue; }
        } else {
          // Every placement overflows: the one that fits on its side with the least overflow along it, else the least overall.
          const fits = list.filter(([, n]) => n[0] <= 0).sort((m, n) => m[1][1] - n[1][1])[0];
          const best = fits?.[0] ?? list
            .map(([q, n]) => [q, n.reduce((sum, k) => sum + Math.max(k, 0), 0)] as const)
            .sort((m, n) => m[1] - n[1])[0][0];
          if (best !== p && resets-- > 0) { p = best; continue; }
        }
      }
    }

    // shift: along the edge, back inside the viewport.
    const ov = overflow();
    if (v) x = Math.max(x + ov.left, Math.min(x, x - ov.right));
    else y = Math.max(y + ov.top, Math.min(y, y - ov.bottom));

    if (o.fit) {
      const out = overflow(), room = f.height - out.top - out.bottom;
      el.style.setProperty("--ds-floating-anchor-width", `${Math.round(ref.width)}px`);
      el.style.setProperty("--ds-floating-available-height", `${Math.floor(v ? Math.min(f.height - out[side], room) : room)}px`);
      const next = measure(el);
      if ((next.width !== f.width || next.height !== f.height) && resets-- > 0) { f = next; continue; }
    }

    if (o.arrow) {
      const len = v ? "width" : "height", at = v ? x : y, start = v ? ref.x : ref.y;
      const size = measure(o.arrow)[len];
      const client = (o.arrow.offsetParent as HTMLElement | null)?.[v ? "clientWidth" : "clientHeight"] || el[v ? "clientWidth" : "clientHeight"] || f[len];
      const pad = Math.min(ARROW_PADDING, client / 2 - size / 2 - 1);
      const max = client - size - pad;
      const center = client / 2 - size / 2 + (ref[len] + start - at - f[len]) / 2 - (at - start) / 2;
      const offset = Math.max(pad, Math.min(center, max));
      // An anchor too small for the arrow to reach from the aligned edge: move the element so it can, once.
      const shift = !arrowAt && align && center !== offset && ref[len] / 2 - pad - size / 2 < 0 ? (center < pad ? center - pad : center - max) : 0;
      arrowAt = v ? { x: offset } : { y: offset };
      if (shift) {
        alignShift = shift;
        if (v) x += shift; else y += shift;
        if (resets-- > 0) { recompute = false; continue; }
      }
    }
    return { x, y, placement: p, arrow: arrowAt };
  }
}

/**
 * Maps viewport rects into the coordinates `el`'s `left`/`top` use: those of its containing block, the viewport unless an
 * ancestor makes one (a transformed dialog mid-animation). `clip`: the box `el` must stay in, minus the padding.
 */
function frame(el: HTMLElement) {
  const doc = el.ownerDocument, win = doc.defaultView!, vv = win.visualViewport;
  const webkit = typeof CSS != "undefined" && !!CSS.supports?.("-webkit-backdrop-filter", "none");
  const html = doc.documentElement;
  let clip: Edges = vv
    ? { left: vv.offsetLeft, top: vv.offsetTop, right: vv.offsetLeft + vv.width, bottom: vv.offsetTop + vv.height }
    : { left: 0, top: 0, right: html.clientWidth, bottom: html.clientHeight };
  let block: HTMLElement | undefined;
  // Walk the containing-block chain: a fixed element escapes the overflow of every ancestor up to its containing block.
  let chain = "fixed";
  for (let n = el.parentElement; n && n !== doc.body && n !== html; n = n.parentElement) {
    const css = getComputedStyle(n), contains = containsFixed(css, webkit);
    if (!contains && (chain === "fixed" || (chain === "absolute" && css.position === "static"))) continue;
    if (contains) block ??= n;
    chain = css.position;
    if (/auto|scroll|overlay|hidden|clip/.test(css.overflow + css.overflowX + css.overflowY) && css.display !== "inline" && css.display !== "contents") {
      const r = n.getBoundingClientRect(), [s, t] = scale(n, r);
      const left = r.left + n.clientLeft * s, top = r.top + n.clientTop * t;
      clip = {
        left: Math.max(clip.left, left),
        top: Math.max(clip.top, top),
        right: Math.min(clip.right, left + n.clientWidth * s),
        bottom: Math.min(clip.bottom, top + n.clientHeight * t),
      };
    }
  }
  // Fixed coordinates are relative to the containing block's padding box, scrolled and scaled with it.
  let ox = 0, oy = 0, sx = 1, sy = 1, vx = 0, vy = 0;
  if (block) {
    const r = block.getBoundingClientRect();
    [sx, sy] = scale(block, r);
    ox = r.left + (block.clientLeft - block.scrollLeft) * sx;
    oy = r.top + (block.clientTop - block.scrollTop) * sy;
  } else {
    // A page scrollbar on the left (Firefox in right-to-left locales) moves the viewport's origin; WebKit's client rects
    // are relative to the visual viewport when zoomed in.
    vx = (webkit && vv ? vv.offsetLeft : 0) - (html.getBoundingClientRect().left + html.scrollLeft);
    vy = webkit && vv ? vv.offsetTop : 0;
  }
  return {
    rect: (r: DOMRect): Rect => ({ x: (r.left + vx - ox) / sx, y: (r.top + vy - oy) / sy, width: r.width / sx, height: r.height / sy }),
    clip: {
      left: (clip.left + PADDING - ox) / sx,
      top: (clip.top + PADDING - oy) / sy,
      right: (clip.right - PADDING - ox) / sx,
      bottom: (clip.bottom - PADDING - oy) / sy,
    },
  };
}

/** The side and corner the content grows from: the one facing the anchor. */
function transformOrigin(placement: Placement, dir: Direction) {
  const [side, align] = parts(placement);
  if (!align) return `${OPPOSITE[side]} center`;
  if (side === "left" || side === "right") return `${OPPOSITE[side]} ${align === "start" ? "top" : "bottom"}`;
  return `${OPPOSITE[side]} ${(align === "start") === (dir === "ltr") ? "left" : "right"}`;
}

/** Positions `el` next to `anchor` once. */
function place(anchor: Element | VirtualElement, el: HTMLElement, o: FloatOptions) {
  const f = frame(el);
  const pos = compute(f.rect(anchor.getBoundingClientRect()), f.clip, el, o, getComputedStyle(el).direction === "rtl");
  o.onPlacement?.(pos.placement);
  el.style.left = `${Math.round(pos.x)}px`;
  el.style.top = `${Math.round(pos.y)}px`;
  el.style.setProperty("--ds-floating-transform-origin", transformOrigin(pos.placement, o.dir));
  const a = pos.arrow;
  if (o.arrow && a) {
    const side = parts(pos.placement)[0];
    Object.assign(o.arrow.style, { left: a.x != null ? `${a.x}px` : "", top: a.y != null ? `${a.y}px` : "", right: "", bottom: "", [side]: "100%" });
    o.arrow.dataset.side = side;
  }
}

/**
 * Calls `onMove` when `el` moves without a scroll or resize (a layout shift): an IntersectionObserver whose root margin
 * hugs `el`'s box reports any change in how much of it is inside, and is rebuilt around the new box.
 */
function observeMove(el: Element, onMove: () => void) {
  const doc = el.ownerDocument, root = doc.documentElement;
  let io: IntersectionObserver | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { clearTimeout(timer); io?.disconnect(); };
  const refresh = (skip = false, threshold = 1) => {
    stop();
    const r = el.getBoundingClientRect();
    if (!skip) onMove();
    if (!r.width || !r.height) return;
    const margin = [r.top, root.clientWidth - r.right, root.clientHeight - r.bottom, r.left].map((n) => `${-Math.floor(n)}px`).join(" ");
    let first = true;
    io = new IntersectionObserver(([entry]) => {
      const now = el.getBoundingClientRect();
      if (now.x !== r.x || now.y !== r.y || now.width !== r.width || now.height !== r.height) return refresh();
      const ratio = entry!.intersectionRatio;
      if (ratio !== threshold) {
        if (!first) return refresh();
        // Clipped in place: the ratio stays 0, so check again later rather than loop.
        if (!ratio) timer = setTimeout(() => refresh(false, 1e-7), 1000);
        else refresh(false, ratio);
      }
      first = false;
    }, { root: doc, rootMargin: margin, threshold: Math.max(0, Math.min(1, threshold)) || 1 });
    io.observe(el);
  };
  const onResize = () => refresh(true);
  doc.defaultView!.addEventListener("resize", onResize);
  refresh(true);
  return () => { doc.defaultView!.removeEventListener("resize", onResize); stop(); };
}

/**
 * Keeps `el` next to `anchor` until the returned cleanup runs: on any scroll (outside `el`), viewport resize, resize of
 * either element, or move of the anchor.
 */
export function float(anchor: Element | VirtualElement, el: HTMLElement, o: FloatOptions): () => void {
  el.style.position = "fixed";
  const update = () => place(anchor, el, o);
  const win = el.ownerDocument.defaultView!, vv = win.visualViewport;
  const ref = anchor instanceof Element ? anchor : anchor.contextElement;
  const onScroll = (e: Event) => { if (!(e.target instanceof Node && el.contains(e.target))) update(); };
  win.addEventListener("scroll", onScroll, { capture: true, passive: true });
  win.addEventListener("resize", update);
  vv?.addEventListener("scroll", update);
  vv?.addEventListener("resize", update);
  const stopMove = ref && typeof IntersectionObserver == "function" ? observeMove(ref, update) : undefined;
  let reobserve = 0;
  const ro = typeof ResizeObserver == "function"
    ? new ResizeObserver(([entry]) => {
      // The anchor resized: let this update settle before watching `el` again, so `fit` cannot loop.
      if (entry?.target === ref) {
        ro!.unobserve(el);
        cancelAnimationFrame(reobserve);
        reobserve = requestAnimationFrame(() => ro!.observe(el));
      }
      update();
    })
    : undefined;
  if (ref) ro?.observe(ref);
  ro?.observe(el);
  update();
  return () => {
    win.removeEventListener("scroll", onScroll, { capture: true });
    win.removeEventListener("resize", update);
    vv?.removeEventListener("scroll", update);
    vv?.removeEventListener("resize", update);
    stopMove?.();
    if (reobserve) cancelAnimationFrame(reobserve);
    ro?.disconnect();
  };
}

/** Keeps `el()` next to `anchor()` while both exist; the options are tracked. */
export function createFloating(anchor: () => Element | VirtualElement | undefined, el: () => HTMLElement | undefined, options: () => FloatOptions) {
  createEffect(
    () => ({ a: anchor(), el: el(), o: options() }),
    ({ a, el, o }) => (a && el ? float(a, el, o) : undefined),
  );
}
