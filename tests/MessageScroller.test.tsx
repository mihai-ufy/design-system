import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@solidjs/web";
import { mount, settle } from "./helpers";
import { flush } from "solid-js";
import { MessageScroller } from "../src/components/ai/MessageScroller";

const vp = (c: HTMLElement) => c.querySelector(".ds-message-scroller__viewport") as HTMLElement;
const btn = (c: HTMLElement) => c.querySelector(".ds-message-scroller__button") as HTMLButtonElement;
function metrics(el: HTMLElement, m: { scrollHeight: number; clientHeight: number }) {
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => m.scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => m.clientHeight });
}
const scrollTo = (el: HTMLElement, top: number) => { el.scrollTop = top; el.dispatchEvent(new Event("scroll")); };

describe("MessageScroller", () => {
  it("is a labelled live log and focusable", () => {
    const { container } = mount(() => <MessageScroller><p>hi</p></MessageScroller>);
    const v = vp(container);
    expect(v.getAttribute("role")).toBe("log");
    expect(v.getAttribute("aria-label")).toBe("Messages");
    expect(v.getAttribute("aria-live")).toBe("polite");
    expect(v.getAttribute("aria-relevant")).toBe("additions");
    expect(v.getAttribute("tabindex")).toBe("0");
    expect(container.textContent).toContain("hi");
  });
  it("custom label, busy, class and attrs; no prop leakage", () => {
    const { container } = mount(() => <MessageScroller label="Chat" busy class="x" data-a="1" threshold={5} autoScroll={false} />);
    expect(vp(container).getAttribute("aria-label")).toBe("Chat");
    expect(vp(container).getAttribute("aria-busy")).toBe("true");
    expect(vp(container).getAttribute("data-a")).toBe("1");
    expect(vp(container).hasAttribute("threshold")).toBe(false);
    expect(container.firstElementChild!.classList.contains("x")).toBe(true);
  });
  it("calls a bound [handler, data] onScroll", () => {
    const onScroll = vi.fn();
    const { container } = mount(() => <MessageScroller onScroll={[onScroll, "x"]} />);
    vp(container).dispatchEvent(new Event("scroll"));
    expect(onScroll).toHaveBeenCalledWith("x", expect.any(Event));
  });
  it("button is inactive and inert at the end", () => {
    const { container } = mount(() => <MessageScroller />);
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(btn(container).hasAttribute("inert")).toBe(true);
    expect(btn(container).getAttribute("tabindex")).toBe("-1");
  });
  it("shows the button when scrolled away and hides it on return", async () => {
    const onAtEndChange = vi.fn();
    const { container, settle } = mount(() => <MessageScroller onAtEndChange={onAtEndChange} />);
    const v = vp(container);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 100); await settle();
    expect(btn(container).getAttribute("data-active")).toBe("true");
    expect(btn(container).hasAttribute("inert")).toBe(false);
    expect(onAtEndChange).toHaveBeenLastCalledWith(false);
    scrollTo(v, 790); await settle();
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(onAtEndChange).toHaveBeenLastCalledWith(true);
  });
  it("gives focus to the log when the focused button hides because the log reached its end another way", async () => {
    const { container, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 100); await settle();
    btn(container).focus();
    scrollTo(v, 800); await settle(); // scrolled to the end with the wheel, the button still focused
    expect(btn(container).hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(v);
  });
  it("clicking the button scrolls to the end", async () => {
    const { container, user, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 0); await settle();
    await user.click(btn(container)); await settle();
    expect(v.scrollTop).toBe(1000);
    expect(btn(container).getAttribute("data-active")).toBe("false");
  });
  it("sticks to the bottom when content is added while following", async () => {
    const { container, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    m.scrollHeight = 700;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(700);
  });
  it("does not move when the reader scrolled away", async () => {
    const { container, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    const m = { scrollHeight: 1000, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 100); await settle();
    m.scrollHeight = 1200;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(100);
    expect(btn(container).getAttribute("data-active")).toBe("true");
  });
  it("autoScroll=false never follows", async () => {
    const { container, settle } = mount(() => <MessageScroller autoScroll={false} defaultScrollPosition="start" />);
    const v = vp(container);
    const m = { scrollHeight: 200, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 0); await settle();
    m.scrollHeight = 600;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(0);
  });
  it("button has a default and custom accessible name", () => {
    expect(btn(mount(() => <MessageScroller />).container).getAttribute("aria-label")).toBe("Scroll to latest message");
    expect(btn(mount(() => <MessageScroller buttonLabel="Latest" />).container).getAttribute("aria-label")).toBe("Latest");
  });
});

describe("MessageScroller content resizes", () => {
  /** jsdom has no ResizeObserver. This one records what each observer watches; grow() fires every observer
   *  watching an element whose height changes when `node` grows: its ancestors inside the scrollable
   *  viewport (the viewport itself keeps its fixed height, so it does not fire). */
  const observers: Array<{ cb: ResizeObserverCallback; targets: Set<Element>; self: ResizeObserver }> = [];
  class FakeResizeObserver {
    rec: (typeof observers)[number];
    constructor(cb: ResizeObserverCallback) { this.rec = { cb, targets: new Set(), self: this as unknown as ResizeObserver }; observers.push(this.rec); }
    observe(el: Element) { this.rec.targets.add(el); }
    unobserve(el: Element) { this.rec.targets.delete(el); }
    disconnect() { this.rec.targets.clear(); }
  }
  const grow = (node: Element, viewport: Element) => {
    const changed: Element[] = [];
    for (let n: Element | null = node; n && n !== viewport; n = n.parentElement) changed.push(n);
    for (const o of observers) {
      const entries = changed.filter((el) => o.targets.has(el)).map((target) => ({ target }) as ResizeObserverEntry);
      if (entries.length) o.cb(entries, o.self);
    }
  };
  afterEach(() => { observers.length = 0; vi.unstubAllGlobals(); });

  it("keeps following when content grows without a DOM change (an image finished loading)", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const { container, settle } = mount(() => <MessageScroller><p><img alt="chart" /></p></MessageScroller>);
    const v = vp(container);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    m.scrollHeight = 900;
    grow(container.querySelector("img")!, v); await settle();
    expect(v.scrollTop).toBe(900);
    expect(btn(container).getAttribute("data-active")).toBe("false");
  });

  it("does not follow a content resize when the reader scrolled away, and shows the button", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const { container, settle } = mount(() => <MessageScroller><p><img alt="chart" /></p></MessageScroller>);
    const v = vp(container);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 100); await settle();
    m.scrollHeight = 900;
    grow(container.querySelector("img")!, v); await settle();
    expect(v.scrollTop).toBe(100);
    expect(btn(container).getAttribute("data-active")).toBe("true");
  });

  it("with autoScroll off, content growing past the end shows the button", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const { container, settle } = mount(() => <MessageScroller autoScroll={false}><p><img alt="chart" /></p></MessageScroller>);
    const v = vp(container);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    expect(btn(container).getAttribute("data-active")).toBe("false");
    m.scrollHeight = 900;
    grow(container.querySelector("img")!, v); await settle();
    expect(v.scrollTop).toBe(300);
    expect(btn(container).getAttribute("data-active")).toBe("true");
  });

  it("stops observing when unmounted", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const host = document.createElement("div");
    const dispose = render(() => <MessageScroller><p>hi</p></MessageScroller>, host);
    flush();
    expect(observers.some((o) => o.targets.size > 0)).toBe(true);
    dispose();
    expect(observers.every((o) => o.targets.size === 0)).toBe(true);
  });

  it("still follows added rows where ResizeObserver does not exist", async () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <MessageScroller />, host);
    flush(); await settle();
    const v = vp(host);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    m.scrollHeight = 700;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(700);
    expect(() => dispose()).not.toThrow();
  });
});

describe("MessageScroller ref", () => {
  it("passes the scrollable viewport to a caller's ref and keeps working", async () => {
    let got: HTMLDivElement | undefined;
    const { container, user, settle } = mount(() => <MessageScroller ref={(el) => { got = el; }} />);
    const v = vp(container);
    expect(got).toBe(v);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 0); await settle();
    await user.click(btn(container)); await settle();
    expect(v.scrollTop).toBe(1000);
  });
  it("forwards ref to the viewport and still follows the end", async () => {
    let r: HTMLDivElement | undefined;
    const { container, settle } = mount(() => <MessageScroller ref={(e) => { r = e; }}><p>a</p></MessageScroller>);
    await settle();
    expect(r).toBe(vp(container));
    metrics(vp(container), { scrollHeight: 1000, clientHeight: 200 });
    btn(container).click();
    expect(vp(container).scrollTop).toBe(1000);
  });
});
