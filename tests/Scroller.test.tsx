import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { Scroller, type ScrollerProps } from "../packages/core/src/components/Scroller";

type Metrics = { top?: number; left?: number; sh?: number; ch?: number; sw?: number; cw?: number };
function metrics(el: HTMLElement, m: Metrics) {
  const d = (k: string, v: number) => Object.defineProperty(el, k, { configurable: true, writable: true, value: v });
  d("scrollTop", m.top ?? 0); d("scrollLeft", m.left ?? 0);
  d("scrollHeight", m.sh ?? 0); d("clientHeight", m.ch ?? 0);
  d("scrollWidth", m.sw ?? 0); d("clientWidth", m.cw ?? 0);
}
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-scroller")!;
const attrs = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
const region = { role: "region", tabindex: "0" };

describe("Scroller", () => {
  it.each<[string, ScrollerProps, Record<string, string>]>([
    ["no props: vertical, unnamed, no edge flags when nothing overflows", {}, { ...region, class: "ds-scroller ds-scroller--vertical" }],
    ["label names it", { label: "Log" }, { ...region, class: "ds-scroller ds-scroller--vertical", "aria-label": "Log" }],
    ["horizontal, class and native attributes", { orientation: "horizontal", class: "k", "data-x": "1" } as ScrollerProps, { ...region, class: "ds-scroller ds-scroller--horizontal k", "data-x": "1" }],
    ["own props and onScroll are not attributes", { label: "L", orientation: "horizontal", class: "k", onScroll: () => {} }, { ...region, class: "ds-scroller ds-scroller--horizontal k", "aria-label": "L" }],
    ["unknown orientation reads as vertical", { orientation: "diagonal" as never }, { ...region, class: "ds-scroller ds-scroller--vertical" }],
    ["blank label drops aria-label", { label: "" }, { ...region, class: "ds-scroller ds-scroller--vertical" }],
    ["whitespace label drops aria-label", { label: "   " }, { ...region, class: "ds-scroller ds-scroller--vertical" }],
    ["only label names it; role and tabindex are fixed", { "aria-label": "X", "aria-labelledby": "h", role: "list", tabindex: -1, style: { height: "10px" } }, { ...region, class: "ds-scroller ds-scroller--vertical", "aria-labelledby": "h", style: "height: 10px;" }],
  ])("%s", (_, props, expected) => {
    const { container } = mount(() => <Scroller {...props}>hi</Scroller>);
    expect(attrs(root(container))).toEqual(expected);
    expect(root(container).textContent).toBe("hi");
  });
  // Each step sets the scroll metrics, fires scroll and expects [data-start, data-end] (null: absent).
  it.each<[string, ScrollerProps, Array<[Metrics, string | null, string | null]>]>([
    ["vertical: from the top to the bottom", { style: { height: "10px" } }, [
      [{ top: 0, sh: 500, ch: 100 }, null, ""],
      [{ top: 200, sh: 500, ch: 100 }, "", ""],
      [{ top: 400, sh: 500, ch: 100 }, "", null],
    ]],
    ["tolerates 1px rounding at either end", {}, [
      [{ top: 1, sh: 500, ch: 100 }, null, ""],
      [{ top: 2, sh: 500, ch: 100 }, "", ""],
      [{ top: 399.5, sh: 500, ch: 100 }, "", null],
      [{ top: 398, sh: 500, ch: 100 }, "", ""],
    ]],
    ["exact end boundary: pos + view == size - 1 is the end", {}, [
      [{ top: 10, sh: 111, ch: 100 }, "", null],
      [{ top: 9, sh: 111, ch: 100 }, "", ""],
    ]],
    ["horizontal uses width/left, also negative (rtl) scrollLeft", { orientation: "horizontal" }, [
      [{ left: 1, sw: 500, cw: 100 }, null, ""],
      [{ left: 50, sw: 500, cw: 100, top: 0, sh: 0, ch: 0 }, "", ""],
      [{ left: -400, sw: 500, cw: 100 }, "", null],
    ]],
  ])("scroll updates data-start/data-end, %s", async (_, props, steps) => {
    const { container } = mount(() => <Scroller {...props} />);
    const r = root(container);
    for (const [m, start, end] of steps) {
      metrics(r, m);
      r.dispatchEvent(new Event("scroll")); await settle();
      expect([r.getAttribute("data-start"), r.getAttribute("data-end")]).toEqual([start, end]);
    }
  });
  it("calls the user's onScroll, a function or a [handler, data] pair, with the event", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Scroller onScroll={fn} />);
    const e = new Event("scroll");
    root(container).dispatchEvent(e); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(e);
    const bound = vi.fn();
    const b = mount(() => <Scroller onScroll={[bound, "data"]} />);
    const e2 = new Event("scroll");
    root(b.container).dispatchEvent(e2); await settle();
    expect(bound.mock.calls).toEqual([["data", e2]]);
  });
  it("computes edges on mount from layout and again when the box resizes, without a scroll event", async () => {
    const proto = HTMLElement.prototype;
    const d = Object.getOwnPropertyDescriptor(proto, "scrollHeight");
    Object.defineProperty(proto, "scrollHeight", { configurable: true, get: () => 500 });
    Object.defineProperty(proto, "clientHeight", { configurable: true, get: () => 100 });
    const RO = globalThis.ResizeObserver;
    const observers: Array<{ cb: () => void; el?: Element }> = [];
    globalThis.ResizeObserver = class { o: { cb: () => void; el?: Element }; constructor(cb: () => void) { this.o = { cb }; observers.push(this.o); } observe(el: Element) { this.o.el = el; } unobserve() {} disconnect() {} } as never;
    try {
      const { container } = mount(() => <Scroller />);
      await settle();
      const r = root(container);
      expect(r.getAttribute("data-end")).toBe("");
      expect(r.hasAttribute("data-start")).toBe(false);
      expect(observers.map((o) => o.el)).toEqual([r]);
      metrics(r, { top: 0, sh: 100, ch: 100 });
      observers[0].cb(); await settle();
      expect([r.getAttribute("data-start"), r.getAttribute("data-end")]).toEqual([null, null]);
      // Content arriving (async rows, streamed text) grows the overflow with no resize or scroll: the flags follow.
      metrics(r, { top: 0, sh: 500, ch: 100 });
      r.appendChild(document.createElement("p")); await settle();
      expect(r.getAttribute("data-end")).toBe("");
    } finally {
      globalThis.ResizeObserver = RO;
      delete (proto as any).scrollHeight; delete (proto as any).clientHeight;
      if (d) Object.defineProperty(proto, "scrollHeight", d);
    }
  });

  it("gives up width and height first and breaks long words inside instead of clipping them", () => {
    useStyles("packages/core/src/components/Scroller.css");
    const { container } = mount(() => <Scroller>hi</Scroller>);
    const style = getComputedStyle(root(container));
    expect(style.minWidth).toBe("0px");
    expect(style.minHeight).toBe("0px");
    expect(style.overflowWrap).toBe("anywhere");
  });
});
