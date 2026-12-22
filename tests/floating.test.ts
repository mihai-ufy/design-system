import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { float, type FloatOptions } from "../packages/core/src/components/floating";

// jsdom has no layout: boxes are stubbed. Expected values follow Floating UI's offset, flip, shift, size and arrow
// middleware (which ./floating replaced), in a 400 × 300 viewport that keeps 8px of padding.
const box = (el: Element, x: number, y: number, width: number, height: number) => {
  el.getBoundingClientRect = () => new DOMRect(x, y, width, height);
  for (const [k, v] of Object.entries({ offsetWidth: width, offsetHeight: height, clientWidth: width, clientHeight: height })) {
    Object.defineProperty(el, k, { configurable: true, value: v });
  }
  if (el instanceof HTMLElement) Object.assign(el.style, { width: `${width}px`, height: `${height}px` });
};
const anchorAt = (x: number, y: number, width: number, height: number) => {
  const a = document.body.appendChild(document.createElement("button"));
  box(a, x, y, width, height);
  return a;
};
/** A floating element of the given size; `box` is not used for its position, only its size counts. */
const floating = (width: number, height: number, parent: Element = document.body) => {
  const el = parent.appendChild(document.createElement("div"));
  box(el, 0, 0, width, height);
  return el;
};
const options = (o: Partial<FloatOptions>): FloatOptions => ({ placement: "bottom-start", gutter: 4, dir: "ltr", ...o });
const pos = (el: HTMLElement) => [el.style.left, el.style.top];
const stops: (() => void)[] = [];
const run = (anchor: Element | Parameters<typeof float>[0], el: HTMLElement, o: Partial<FloatOptions>) => { stops.push(float(anchor, el, options(o))); };

beforeEach(() => {
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 400 });
  Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: 300 });
});
afterEach(() => {
  while (stops.length) stops.pop()!();
  delete (document.documentElement as { clientWidth?: number }).clientWidth;
  delete (document.documentElement as { clientHeight?: number }).clientHeight;
});

describe("float", () => {
  it("places the element on the requested side, `gutter` away, fixed", () => {
    const el = floating(120, 60);
    run(anchorAt(50, 50, 80, 30), el, {});
    expect(el.style.position).toBe("fixed");
    expect(pos(el)).toEqual(["50px", "84px"]);
    expect(el.style.getPropertyValue("--ds-floating-transform-origin")).toBe("top left");
  });

  it("flips to the other side when the requested one has no room, and reports it", () => {
    const el = floating(120, 60), onPlacement = vi.fn();
    run(anchorAt(50, 240, 80, 30), el, { onPlacement });
    expect(pos(el)).toEqual(["50px", "176px"]);
    expect(onPlacement).toHaveBeenLastCalledWith("top-start");
    expect(el.style.getPropertyValue("--ds-floating-transform-origin")).toBe("bottom left");
  });

  it("keeps the requested side when neither fits, and shifts along it to stay 8px inside", () => {
    const el = floating(120, 60), onPlacement = vi.fn();
    run(anchorAt(350, 50, 40, 20), el, { placement: "bottom", onPlacement });
    expect(pos(el)).toEqual(["272px", "74px"]);
    expect(onPlacement).toHaveBeenLastCalledWith("bottom");
  });

  it("tries the other alignment before the other side", () => {
    const el = floating(120, 60), onPlacement = vi.fn();
    run(anchorAt(330, 50, 40, 20), el, { onPlacement });
    expect(pos(el)).toEqual(["250px", "74px"]);
    expect(onPlacement).toHaveBeenLastCalledWith("bottom-end");
  });

  it("stays inside an overflow-clipping ancestor that is its containing block", () => {
    const wrapper = document.body.appendChild(document.createElement("div"));
    box(wrapper, 10, 20, 200, 150);
    Object.assign(wrapper.style, { transform: "translate(10px, 20px)", overflow: "hidden" });
    const el = floating(120, 60, wrapper), onPlacement = vi.fn();
    run(anchorAt(150, 50, 40, 20), el, { onPlacement });
    expect(pos(el)).toEqual(["60px", "54px"]);
    expect(onPlacement).toHaveBeenLastCalledWith("bottom-end");
  });

  it("aligns -start to the right edge in rtl", () => {
    const el = floating(120, 60);
    el.dir = "rtl";
    run(anchorAt(50, 50, 80, 30), el, { dir: "rtl" });
    expect(pos(el)).toEqual(["10px", "84px"]);
    expect(el.style.getPropertyValue("--ds-floating-transform-origin")).toBe("top right");
  });

  it("offsets along the edge by `alignOffset` (a submenu lining up its first item)", () => {
    const el = floating(120, 60);
    run(anchorAt(50, 50, 80, 30), el, { placement: "right-start", gutter: 0, alignOffset: -4 });
    expect(pos(el)).toEqual(["130px", "46px"]);
  });

  it("`fit` exposes the room left below and the anchor's width", () => {
    const el = floating(120, 60);
    run(anchorAt(50, 50, 80, 30), el, { gutter: 8, fit: true });
    expect(el.style.getPropertyValue("--ds-floating-available-height")).toBe("204px");
    expect(el.style.getPropertyValue("--ds-floating-anchor-width")).toBe("80px");
  });

  it("points the arrow at the anchor's centre, past half its height", () => {
    const el = floating(200, 100), arrow = el.appendChild(document.createElement("div"));
    box(arrow, 0, 0, 30, 30);
    run(anchorAt(100, 50, 80, 30), el, { placement: "bottom", gutter: 6, arrow });
    expect(pos(el)).toEqual(["40px", "101px"]);
    expect([arrow.style.left, arrow.style.top, arrow.style.bottom, arrow.dataset.side]).toEqual(["85px", "", "100%", "bottom"]);
  });

  it("positions inside a transformed ancestor relative to it", () => {
    const wrapper = document.body.appendChild(document.createElement("div"));
    box(wrapper, 10, 20, 300, 200);
    wrapper.style.transform = "translate(10px, 20px)";
    const el = floating(120, 60, wrapper);
    run(anchorAt(50, 50, 80, 30), el, {});
    expect(pos(el)).toEqual(["40px", "64px"]);
  });

  it("anchors to a virtual element (a pointer position)", () => {
    const el = floating(120, 60);
    run({ getBoundingClientRect: () => new DOMRect(200, 100, 0, 0) }, el, { gutter: 0 });
    expect(pos(el)).toEqual(["200px", "100px"]);
  });

  it("follows the anchor on scroll until stopped, ignoring scrolls inside the element", () => {
    const anchor = anchorAt(50, 50, 80, 30), el = floating(120, 60);
    const inner = el.appendChild(document.createElement("div"));
    const stop = float(anchor, el, options({}));
    box(anchor, 60, 40, 80, 30);
    inner.dispatchEvent(new Event("scroll"));
    expect(pos(el)).toEqual(["50px", "84px"]);
    document.dispatchEvent(new Event("scroll"));
    expect(pos(el)).toEqual(["60px", "74px"]);
    stop();
    box(anchor, 70, 30, 80, 30);
    window.dispatchEvent(new Event("resize"));
    document.dispatchEvent(new Event("scroll"));
    expect(pos(el)).toEqual(["60px", "74px"]);
  });
});
