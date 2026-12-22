import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@solidjs/web";
import { mount, settle, useStyles } from "./helpers";
import { flush } from "solid-js";
import { MessageScroller } from "../packages/core/src/components/ai/MessageScroller";

const vp = (c: HTMLElement) => c.querySelector(".ds-message-scroller__viewport") as HTMLElement;
const btn = (c: HTMLElement) => c.querySelector(".ds-message-scroller__button") as HTMLButtonElement;
const attrs = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
function metrics(el: HTMLElement, m: { scrollHeight: number; clientHeight: number }) {
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => m.scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => m.clientHeight });
}
const scrollTo = (el: HTMLElement, top: number) => { el.scrollTop = top; el.dispatchEvent(new Event("scroll")); };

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

describe("MessageScroller", () => {
  it("is a focusable polite log named Messages around the rows, with an inert jump button; label, aria-label, buttonLabel, busy, class and attributes", () => {
    const { container } = mount(() => <MessageScroller><p>hi</p></MessageScroller>);
    const v = vp(container);
    expect(v.getAttribute("role")).toBe("log");
    expect(v.getAttribute("aria-label")).toBe("Messages");
    expect(v.getAttribute("aria-live")).toBe("polite");
    expect(v.getAttribute("aria-relevant")).toBe("additions");
    expect(v.getAttribute("tabindex")).toBe("0");
    expect(v.hasAttribute("aria-busy")).toBe(false);
    expect(container.textContent).toContain("hi");
    expect(v.querySelector(".ds-message-scroller__content > p")!.textContent).toBe("hi");
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(btn(container).hasAttribute("inert")).toBe(true);
    expect(btn(container).getAttribute("tabindex")).toBe("-1");
    expect(btn(container).type).toBe("button");
    expect(btn(container).getAttribute("aria-label")).toBe("Scroll to latest message");

    // Own props don't leak; role, tabindex and the live-region attributes can't be overridden; label beats aria-label.
    const c = mount(() => (
      <MessageScroller label="Chat" aria-label="Ignored" buttonLabel="Latest" busy class="x" data-a="1" id="log" threshold={5}
        autoScroll={false} defaultScrollPosition="end" onAtEndChange={() => {}} role="region" tabindex="-1" aria-live="off" />
    )).container;
    expect(c.firstElementChild!.className).toBe("ds-message-scroller x");
    expect(attrs(vp(c))).toEqual({
      id: "log", "data-a": "1", role: "log", tabindex: "0", "aria-label": "Chat", "aria-live": "polite", "aria-relevant": "additions",
      "aria-busy": "true", class: "ds-message-scroller__viewport", "data-at-end": "",
    });
    expect(btn(c).getAttribute("aria-label")).toBe("Latest");
    expect(vp(mount(() => <MessageScroller aria-label="Transcript" />).container).getAttribute("aria-label")).toBe("Transcript");
  });

  it("opens at the end (or the start); scrolling away past threshold shows the button, back hides it, focus leaves the hiding button for the log; reports onAtEndChange and onScroll", async () => {
    const onAtEndChange = vi.fn();
    const onScroll = vi.fn();
    const { container, settle } = mount(() => (
      <MessageScroller onAtEndChange={onAtEndChange} onScroll={[onScroll, "x"]} ref={(e) => metrics(e, { scrollHeight: 1000, clientHeight: 200 })} />
    ));
    const v = vp(container);
    await settle();
    expect(v.scrollTop).toBe(1000);
    expect(onAtEndChange).not.toHaveBeenCalled();
    scrollTo(v, 100); await settle();
    expect(onScroll).toHaveBeenCalledWith("x", expect.any(Event));
    expect(btn(container).getAttribute("data-active")).toBe("true");
    expect(btn(container).hasAttribute("inert")).toBe(false);
    expect(btn(container).hasAttribute("tabindex")).toBe(false);
    expect(v.hasAttribute("data-at-end")).toBe(false);
    expect(onAtEndChange).toHaveBeenLastCalledWith(false);
    scrollTo(v, 790); await settle(); // 10px from the end, within the default 24
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(v.hasAttribute("data-at-end")).toBe(true);
    expect(onAtEndChange).toHaveBeenLastCalledWith(true);
    scrollTo(v, 100); await settle();
    btn(container).focus();
    scrollTo(v, 800); await settle(); // scrolled to the end with the wheel, the button still focused
    expect(btn(container).hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(v);
    expect(onAtEndChange.mock.calls).toEqual([[false], [true], [false], [true]]);

    const t = mount(() => <MessageScroller threshold={5} />);
    metrics(vp(t.container), { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(vp(t.container), 790); await settle();
    expect(btn(t.container).getAttribute("data-active")).toBe("true");
    scrollTo(vp(t.container), 795); await settle();
    expect(btn(t.container).getAttribute("data-active")).toBe("false");

    const startChange = vi.fn();
    const s = mount(() => (
      <MessageScroller defaultScrollPosition="start" onAtEndChange={startChange} ref={(e) => metrics(e, { scrollHeight: 1000, clientHeight: 200 })} />
    ));
    await settle();
    expect(vp(s.container).scrollTop).toBe(0);
    expect(startChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(btn(s.container).getAttribute("data-active")).toBe("true");
    // Opened at the start but short enough to fit, it is at the end, so autoScroll follows the next row.
    const short = { scrollHeight: 200, clientHeight: 200 };
    const f = mount(() => <MessageScroller defaultScrollPosition="start" ref={(e) => metrics(e, short)} />);
    await settle();
    short.scrollHeight = 600;
    vp(f.container).appendChild(document.createElement("p")); await settle();
    expect(vp(f.container).scrollTop).toBe(600);
  });

  it("the button jumps to the end at once, focuses the log and follows new rows again; a caller's ref gets the viewport", async () => {
    let got: HTMLDivElement | undefined;
    const { container, user, settle } = mount(() => <MessageScroller ref={(el) => { got = el; }}><p>a</p></MessageScroller>);
    await settle();
    const v = vp(container);
    expect(got).toBe(v);
    const m = { scrollHeight: 1000, clientHeight: 200 };
    metrics(v, m);
    scrollTo(v, 0); await settle();
    await user.click(btn(container)); await settle();
    expect(v.scrollTop).toBe(1000);
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(document.activeElement).toBe(v);
    m.scrollHeight = 1200;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(1200);
    scrollTo(v, 0); await settle();
    btn(container).click();
    expect(v.scrollTop).toBe(1200);
  });

  const growths = [
    ["a row is added", (v: HTMLElement) => { v.appendChild(document.createElement("p")); }],
    // No DOM change: only the ResizeObserver on the content sees it.
    ["an image finishes loading", (v: HTMLElement) => grow(v.querySelector("img")!, v)],
  ] as const;
  const cases = [
    ["follows it at the end", {}, 300, 900, "false"],
    ["stays put once scrolled away", {}, 100, 100, "true"],
    ["never follows with autoScroll={false}", { autoScroll: false, defaultScrollPosition: "start" as const }, 300, 300, "true"],
  ] as const;
  it.each(growths.flatMap(([how, add]) => cases.map(([what, props, from, to, active]) => [how, what, props, from, to, active, add] as const)))(
    "when %s, it %s", async (_how, _what, props, from, to, active, add) => {
      vi.stubGlobal("ResizeObserver", FakeResizeObserver);
      const { container, settle } = mount(() => <MessageScroller {...props}><p><img alt="chart" /></p></MessageScroller>);
      const v = vp(container);
      const m = { scrollHeight: 500, clientHeight: 200 };
      metrics(v, m); scrollTo(v, from); await settle();
      expect(btn(container).getAttribute("data-active")).toBe(from === 300 ? "false" : "true");
      m.scrollHeight = 900;
      add(v); await settle();
      expect(v.scrollTop).toBe(to);
      expect(btn(container).getAttribute("data-active")).toBe(active);
    },
  );

  it.each([["a", FakeResizeObserver], ["no", undefined]] as const)("with %s ResizeObserver, follows added rows, unmounts cleanly and stops observing", async (_, RO) => {
    vi.stubGlobal("ResizeObserver", RO);
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <MessageScroller><p>hi</p></MessageScroller>, host);
    flush(); await settle();
    expect(observers.some((o) => o.targets.size > 0)).toBe(!!RO);
    const v = vp(host);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    m.scrollHeight = 700;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(700);
    expect(() => dispose()).not.toThrow();
    expect(observers.every((o) => o.targets.size === 0)).toBe(true);
    m.scrollHeight = 900;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(700);
  });

  it("degenerate props read as their defaults: non-finite or negative threshold, blank names, non-function callbacks, blank class", async () => {
    // A NaN or negative threshold never counts as at the end (the jump button shows at the bottom and new rows
    // stop following); Infinity always counts (the button never shows and history gets yanked to the end).
    for (const threshold of [Number.NaN, -1, Number.POSITIVE_INFINITY]) {
      const m = { scrollHeight: 1000, clientHeight: 200 };
      const { container, settle } = mount(() => <MessageScroller threshold={threshold} ref={(e) => metrics(e, m)} />);
      const v = vp(container);
      await settle();
      expect(v.scrollTop).toBe(1000);
      expect(v.hasAttribute("data-at-end")).toBe(true);
      expect(btn(container).getAttribute("data-active")).toBe("false");
      scrollTo(v, 790); await settle(); // 10px from the end: inside the default 24
      expect(btn(container).getAttribute("data-active")).toBe("false");
      scrollTo(v, 100); await settle(); // 100px from the end: outside it
      expect(btn(container).getAttribute("data-active")).toBe("true");
    }

    // Blank names are no names: label falls through to aria-label, then to the defaults; a blank button label
    // and a non-boolean busy draw no accessible name / aria-busy of their own.
    const c = mount(() => (
      <MessageScroller label="  " aria-label="Transcript" buttonLabel=" " class="  " busy={"yes" as never}
        onAtEndChange={"x" as never} onScroll={"x" as never} />
    )).container;
    expect(vp(c).getAttribute("aria-label")).toBe("Transcript");
    expect(btn(c).getAttribute("aria-label")).toBe("Scroll to latest message");
    expect(vp(c).hasAttribute("aria-busy")).toBe(false);
    expect(c.firstElementChild!.className).toBe("ds-message-scroller");
    expect(vp(mount(() => <MessageScroller label=" " />).container).getAttribute("aria-label")).toBe("Messages");
    // Scrolling with non-function callbacks does not throw.
    const m = { scrollHeight: 1000, clientHeight: 200 };
    const d = mount(() => <MessageScroller onAtEndChange={"x" as never} onScroll={"x" as never} ref={(e) => metrics(e, m)} />);
    await d.settle();
    expect(() => scrollTo(vp(d.container), 0)).not.toThrow();
    await d.settle();
  });

  it("rows shrink and break long words inside the viewport instead of being clipped by overflow-x: hidden", async () => {
    useStyles("packages/core/src/components/ai/MessageScroller.css");
    const { container } = mount(() => <MessageScroller><p>row</p></MessageScroller>);
    const row = container.querySelector(".ds-message-scroller__content > p")!;
    expect(getComputedStyle(row).minWidth).toBe("0px");
    expect(getComputedStyle(row).maxWidth).toBe("100%");
    expect(getComputedStyle(row).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(vp(container)).boxSizing).toBe("border-box");
  });
});
