import { describe, it, expect, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { mount } from "./helpers";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../src/components/Carousel";

const ui = (p: any = {}, extra?: () => any) => () => (
  <Carousel {...p}>
    <CarouselContent>
      <CarouselItem>One</CarouselItem><CarouselItem>Two</CarouselItem><CarouselItem>{extra ? extra() : "Three"}</CarouselItem>
    </CarouselContent>
    <CarouselPrevious /><CarouselNext />
  </Carousel>
);
const geom = (v: HTMLElement, o: Record<string, number>) =>
  Object.entries(o).forEach(([k, val]) => Object.defineProperty(v, k, { configurable: true, writable: true, value: val }));
const rect = (left: number, top: number, w: number, h: number) =>
  ({ left, top, right: left + w, bottom: top + h, width: w, height: h, x: left, y: top, toJSON() {} }) as DOMRect;

/** Lay out 3 slides of `size`px along the axis; scrollTo moves instantly and fires scroll. */
function layout(container: HTMLElement, { size = 100, vertical = false } = {}) {
  const vp = container.querySelector<HTMLElement>(".ds-carousel__viewport")!;
  const items = [...vp.querySelectorAll<HTMLElement>(".ds-carousel__item")];
  const key = vertical ? "scrollTop" : "scrollLeft";
  geom(vp, vertical ? { clientHeight: size, scrollHeight: size * items.length, scrollTop: 0 }
    : { clientWidth: size, scrollWidth: size * items.length, scrollLeft: 0 });
  vp.getBoundingClientRect = () => rect(0, 0, size, size);
  items.forEach((el, i) => {
    el.getBoundingClientRect = () => {
      const at = i * size - (vp as any)[key];
      return vertical ? rect(0, at, size, size) : rect(at, 0, size, size);
    };
  });
  const scrollTo = vi.fn();
  vp.scrollTo = scrollTo as any;
  /** Finish the in-flight scroll: jump to the last scrollTo target and fire the events. */
  const land = () => {
    const last = scrollTo.mock.lastCall?.[0];
    if (last) (vp as any)[key] = vertical ? last.top : last.left;
    vp.dispatchEvent(new Event("scroll"));
    vp.dispatchEvent(new Event("scrollend"));
    flush();
  };
  vp.dispatchEvent(new Event("scroll"));
  flush();
  return { vp, items, scrollTo, land };
}
const btns = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>(".ds-carousel__btn")];
const isOff = (b: HTMLElement) => b.getAttribute("aria-disabled") === "true";

describe("Carousel", () => {
  it("has region/carousel and slide ARIA, with n-of-m slide labels", async () => {
    const { container, settle } = mount(ui());
    await settle();
    const root = container.querySelector(".ds-carousel")!;
    expect(root.getAttribute("role")).toBe("region");
    expect(root.getAttribute("aria-roledescription")).toBe("carousel");
    const items = container.querySelectorAll(".ds-carousel__item");
    expect(items.length).toBe(3);
    expect(items[0].getAttribute("role")).toBe("group");
    expect(items[0].getAttribute("aria-roledescription")).toBe("slide");
    expect([...items].map((i) => i.getAttribute("aria-label"))).toEqual(["1 of 3", "2 of 3", "3 of 3"]);
    expect(container.querySelector(".ds-carousel__viewport")!.hasAttribute("aria-live")).toBe(false);
  });
  it("keeps an aria-label the author gave a slide", async () => {
    const { container, settle } = mount(() => (
      <Carousel><CarouselContent><CarouselItem aria-label="Cover">A</CarouselItem><CarouselItem>B</CarouselItem></CarouselContent></Carousel>
    ));
    await settle();
    const items = container.querySelectorAll(".ds-carousel__item");
    expect(items[0].getAttribute("aria-label")).toBe("Cover");
    expect(items[1].getAttribute("aria-label")).toBe("2 of 2");
  });
  it("orientation class and data attribute", () => {
    const h = mount(ui()).container.querySelector(".ds-carousel")!;
    expect(h.className).toBe("ds-carousel ds-carousel--horizontal");
    const v = mount(ui({ orientation: "vertical" })).container.querySelector(".ds-carousel")!;
    expect(v.classList.contains("ds-carousel--vertical")).toBe(true);
    expect(v.getAttribute("data-orientation")).toBe("vertical");
  });
  it("merges class and attributes without leaking props", () => {
    const { container } = mount(ui({ class: "x", "data-a": "1", orientation: "vertical" }));
    const root = container.querySelector(".ds-carousel")!;
    expect(root.classList.contains("x")).toBe(true);
    expect(root.getAttribute("data-a")).toBe("1");
    expect(root.hasAttribute("orientation")).toBe(false);
  });
  it("buttons are labelled and aria-disabled (still focusable) without overflow", () => {
    const { container } = mount(ui());
    const [prev, next] = btns(container);
    expect(prev.getAttribute("aria-label")).toBe("Previous slide");
    expect(next.getAttribute("aria-label")).toBe("Next slide");
    expect(isOff(prev)).toBe(true);
    expect(isOff(next)).toBe(true);
    expect(prev.disabled).toBe(false);
  });
  it("next/prev scroll to the neighbouring slide and update state", async () => {
    const { container, user } = mount(ui());
    const { scrollTo, land } = layout(container);
    const [prev, next] = btns(container);
    expect(isOff(prev)).toBe(true);
    expect(isOff(next)).toBe(false);
    await user.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
    land();
    expect(isOff(prev)).toBe(false);
    expect(container.querySelector(".ds-carousel__status")!.textContent).toBe("Slide 2 of 3");
    await user.click(prev);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
  });
  it("rapid clicks step from the in-flight target, not the mid-animation position", async () => {
    const { container, user } = mount(ui());
    const { scrollTo, land } = layout(container);
    const [, next] = btns(container);
    await user.click(next);
    await user.click(next);
    expect(scrollTo.mock.calls.map((c) => c[0])).toEqual([{ left: 100 }, { left: 200 }]);
    // Heading for the last slide: Next is already off, and further clicks do nothing.
    expect(isOff(next)).toBe(true);
    await user.click(next);
    expect(scrollTo).toHaveBeenCalledTimes(2);
    land();
    expect(isOff(next)).toBe(true);
    expect(container.querySelector(".ds-carousel__status")!.textContent).toBe("Slide 3 of 3");
  });
  it("a focused button keeps focus when it reaches the end", async () => {
    const { container, user } = mount(ui());
    const { land } = layout(container);
    const [, next] = btns(container);
    next.focus();
    await user.keyboard("{Enter}");
    land();
    await user.keyboard("{Enter}");
    land();
    expect(isOff(next)).toBe(true);
    expect(document.activeElement).toBe(next);
  });
  it("arrow keys, Home and End on the viewport (horizontal)", async () => {
    const { container, user } = mount(ui());
    const { vp, scrollTo, land } = layout(container);
    vp.focus();
    await user.keyboard("{ArrowRight}");
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
    land();
    await user.keyboard("{ArrowLeft}");
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
    land();
    await user.keyboard("{End}");
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 200 });
    land();
    await user.keyboard("{Home}");
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
  });
  it("ignores modified arrow keys", async () => {
    const { container, user } = mount(ui());
    const { vp, scrollTo } = layout(container);
    vp.focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}{Shift>}{ArrowRight}{/Shift}");
    expect(scrollTo).not.toHaveBeenCalled();
  });
  it("leaves arrow keys to controls inside slides", async () => {
    const { container, user } = mount(ui({}, () => <input aria-label="Note" value="hello" />));
    const { scrollTo } = layout(container);
    const input = container.querySelector("input")!;
    input.focus(); // scrolls its (hidden) slide into view, which is fine
    scrollTo.mockClear();
    input.setSelectionRange(5, 5);
    await user.keyboard("{ArrowLeft}{ArrowRight}{ArrowLeft}");
    expect(scrollTo).not.toHaveBeenCalled();
    expect(input.selectionStart).toBe(4);
  });
  it("vertical uses top/ArrowDown only", async () => {
    const { container, user } = mount(ui({ orientation: "vertical" }));
    const { vp, scrollTo } = layout(container, { size: 50, vertical: true });
    vp.focus();
    await user.keyboard("{ArrowDown}");
    expect(scrollTo).toHaveBeenCalledWith({ top: 50 });
    await user.keyboard("{ArrowRight}");
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
  it("a user scroll (wheel) cancels the in-flight target", async () => {
    const { container, user } = mount(ui());
    const { vp, scrollTo } = layout(container);
    const [, next] = btns(container);
    await user.click(next);
    vp.dispatchEvent(new Event("wheel"));
    (vp as any).scrollLeft = 0;
    vp.dispatchEvent(new Event("scroll"));
    flush();
    await user.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
  });
  it("a pointer that cancels the scroll before it starts resets the buttons", async () => {
    const { container, user } = mount(ui());
    const { vp } = layout(container);
    const [prev, next] = btns(container);
    await user.click(next);
    expect(isOff(prev)).toBe(false); // optimistic: heading for slide 2
    vp.dispatchEvent(new Event("pointerdown"));
    flush();
    expect(isOff(prev)).toBe(true); // never left slide 1
  });
  it("a resize mid-scroll re-aims at the same slide in the new layout", async () => {
    const cbs: (() => void)[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { cbs.push(cb); } observe() {} disconnect() {} });
    try {
      const { container, user } = mount(ui());
      const { vp, scrollTo } = layout(container);
      await user.click(btns(container)[1]);
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
      layout(container, { size: 150 }); // slides are now 150px wide
      vp.scrollTo = scrollTo as any;
      cbs.forEach((cb) => cb());
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 150, behavior: "instant" });
    } finally { vi.unstubAllGlobals(); }
  });
  // At rest, Chrome usually re-snaps when the slides change size, but not always: Bombadil saw "Project cards" stay at
  // 711px (slide 4 at 237px) after the docs menu removed the page's scrollbar and the slides grew to 252px.
  describe("a resize at rest keeps the slide it rests on", () => {
    const withRO = async (run: (resize: () => void) => Promise<void>) => {
      const cbs: (() => void)[] = [];
      vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { cbs.push(cb); } observe() {} disconnect() {} });
      try { await run(() => cbs.forEach((cb) => cb())); } finally { vi.unstubAllGlobals(); }
    };
    /** Slides become 150px wide; the browser keeps the scroll offset `at` (it did not re-snap) or moves it. */
    const grow = (container: HTMLElement, scrollTo: ReturnType<typeof vi.fn>, at: number) => {
      const { vp } = layout(container, { size: 150 });
      vp.scrollTo = scrollTo as any;
      vp.scrollLeft = at;
    };
    it("after a button scroll", () => withRO(async (resize) => {
      const { container, user } = mount(ui());
      const { scrollTo, land } = layout(container);
      await user.click(btns(container)[1]);
      land(); // at rest on slide 2 (100px)
      grow(container, scrollTo, 100);
      resize();
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 150, behavior: "instant" });
    }));
    it("after the user's own scroll", () => withRO(async (resize) => {
      const { container } = mount(ui());
      const { vp, scrollTo } = layout(container);
      vp.scrollLeft = 200; // swiped to slide 3
      vp.dispatchEvent(new Event("scroll"));
      vp.dispatchEvent(new Event("scrollend"));
      flush();
      grow(container, scrollTo, 200);
      resize();
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 300, behavior: "instant" });
    }));
    it("and leaves a browser that re-snapped alone", () => withRO(async (resize) => {
      const { container, user } = mount(ui());
      const { scrollTo, land } = layout(container);
      await user.click(btns(container)[1]);
      land();
      grow(container, scrollTo, 150);
      const calls = scrollTo.mock.calls.length;
      resize();
      expect(scrollTo.mock.calls.length).toBe(calls);
    }));
  });
  it("focusing a control in a hidden slide scrolls that slide into view", () => {
    const { container } = mount(ui({}, () => <button>Buy</button>));
    const { scrollTo } = layout(container);
    container.querySelector<HTMLButtonElement>(".ds-carousel__item button")!.focus();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 200 });
  });
  it("viewport is focusable and forwards ref", () => {
    let got: HTMLElement | undefined;
    const { container } = mount(() => <Carousel><CarouselContent ref={(el: HTMLElement) => (got = el)}><CarouselItem>A</CarouselItem></CarouselContent></Carousel>);
    const vp = container.querySelector(".ds-carousel__viewport")!;
    expect(vp.getAttribute("tabindex")).toBe("0");
    expect(got).toBe(vp);
  });
  it("re-checks overflow on resize and slide changes; disconnects on unmount", async () => {
    const cbs: (() => void)[] = [];
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { cbs.push(cb); } observe() {} disconnect = disconnect; });
    try {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const dispose = render(ui(), host);
      flush();
      const vp = host.querySelector<HTMLElement>(".ds-carousel__viewport")!;
      const next = host.querySelector<HTMLButtonElement>(".ds-carousel__btn--next")!;
      expect(isOff(next)).toBe(true);
      geom(vp, { clientWidth: 100, scrollWidth: 300, scrollLeft: 0 });
      cbs.forEach((cb) => cb());
      flush();
      expect(isOff(next)).toBe(false);
      const extra = document.createElement("div");
      extra.className = "ds-carousel__item";
      vp.appendChild(extra);
      await new Promise((r) => setTimeout(r, 0));
      flush();
      expect(extra.getAttribute("aria-label")).toBe("4 of 4");
      dispose();
      expect(disconnect).toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
});
