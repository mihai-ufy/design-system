import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { Scroller } from "../src/components/Scroller";

function metrics(el: HTMLElement, m: { top?: number; left?: number; sh?: number; ch?: number; sw?: number; cw?: number }) {
  const d = (k: string, v: number) => Object.defineProperty(el, k, { configurable: true, writable: true, value: v });
  d("scrollTop", m.top ?? 0); d("scrollLeft", m.left ?? 0);
  d("scrollHeight", m.sh ?? 0); d("clientHeight", m.ch ?? 0);
  d("scrollWidth", m.sw ?? 0); d("clientWidth", m.cw ?? 0);
}
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-scroller")!;

describe("Scroller", () => {
  it("is a focusable labelled region", () => {
    const { container } = mount(() => <Scroller label="Log">hi</Scroller>);
    const r = root(container);
    expect(r.getAttribute("role")).toBe("region");
    expect(r.getAttribute("tabindex")).toBe("0");
    expect(r.getAttribute("aria-label")).toBe("Log");
    expect(r.textContent).toBe("hi");
  });
  it("orientation class and extra props", () => {
    const a = mount(() => <Scroller />);
    expect(root(a.container).className).toContain("ds-scroller--vertical");
    const b = mount(() => <Scroller orientation="horizontal" class="k" data-x="1" />);
    expect(root(b.container).className).toContain("ds-scroller--horizontal");
    expect(root(b.container).className).toContain("k");
    expect(root(b.container).getAttribute("data-x")).toBe("1");
    expect(root(b.container).hasAttribute("orientation")).toBe(false);
  });
  it("no edge flags when nothing overflows", () => {
    const { container } = mount(() => <Scroller />);
    expect(root(container).hasAttribute("data-start")).toBe(false);
    expect(root(container).hasAttribute("data-end")).toBe(false);
  });
  it("vertical scroll updates data-start/data-end", async () => {
    const { container } = mount(() => <Scroller style={{ height: "10px" }} />);
    const r = root(container);
    metrics(r, { top: 0, sh: 500, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-start")).toBe(false);
    expect(r.hasAttribute("data-end")).toBe(true);
    metrics(r, { top: 200, sh: 500, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-start")).toBe(true);
    expect(r.hasAttribute("data-end")).toBe(true);
    metrics(r, { top: 400, sh: 500, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-start")).toBe(true);
    expect(r.hasAttribute("data-end")).toBe(false);
  });
  it("tolerates 1px rounding at end", async () => {
    const { container } = mount(() => <Scroller />);
    const r = root(container);
    metrics(r, { top: 399.5, sh: 500, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-end")).toBe(false);
    metrics(r, { top: 398, sh: 500, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-end")).toBe(true);
  });
  it("horizontal uses width/left", async () => {
    const { container } = mount(() => <Scroller orientation="horizontal" />);
    const r = root(container);
    metrics(r, { left: 50, sw: 500, cw: 100, top: 0, sh: 0, ch: 0 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.hasAttribute("data-start")).toBe(true);
    expect(r.hasAttribute("data-end")).toBe(true);
  });
  it("calls user onScroll", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Scroller onScroll={fn} />);
    root(container).dispatchEvent(new Event("scroll")); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("does not leak own props; exact class", () => {
    const { container } = mount(() => <Scroller label="L" orientation="horizontal" class="k" onScroll={() => {}}>c</Scroller>);
    const r = root(container);
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "role", "tabindex"]);
    expect(r.className).toBe("ds-scroller ds-scroller--horizontal k");
  });
  it("edge flags are empty-valued attributes and exact boundary", async () => {
    const { container } = mount(() => <Scroller />);
    const r = root(container);
    metrics(r, { top: 10, sh: 111, ch: 100 }); // pos+view == size-1 -> not at end
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.getAttribute("data-start")).toBe("");
    expect(r.hasAttribute("data-end")).toBe(false);
    metrics(r, { top: 9, sh: 111, ch: 100 });
    r.dispatchEvent(new Event("scroll")); await settle();
    expect(r.getAttribute("data-end")).toBe("");
  });
  it("computes edges on mount from layout", async () => {
    const proto = HTMLElement.prototype;
    const d = Object.getOwnPropertyDescriptor(proto, "scrollHeight");
    Object.defineProperty(proto, "scrollHeight", { configurable: true, get: () => 500 });
    Object.defineProperty(proto, "clientHeight", { configurable: true, get: () => 100 });
    try {
      const { container } = mount(() => <Scroller />);
      await settle();
      expect(root(container).getAttribute("data-end")).toBe("");
      expect(root(container).hasAttribute("data-start")).toBe(false);
    } finally {
      delete (proto as any).scrollHeight; delete (proto as any).clientHeight;
      if (d) Object.defineProperty(proto, "scrollHeight", d);
    }
  });
});
