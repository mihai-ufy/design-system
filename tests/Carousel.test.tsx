import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { mount, useStyles } from "./helpers";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../packages/core/src/components/Carousel";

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
const status = (c: HTMLElement) => c.querySelector(".ds-carousel__status")!.textContent;
/** Replace ResizeObserver; returns a function that fires every observer's callback. */
function stubResizeObserver(disconnect = () => {}) {
  const cbs: (() => void)[] = [];
  vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { cbs.push(cb); } observe() {} disconnect = disconnect; });
  return () => cbs.forEach((cb) => cb());
}

describe("Carousel", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("has region and slide ARIA, n-of-m slide labels (keeping an author's), labelled buttons and a focusable viewport; forwards class, attributes and ref", async () => {
    useStyles("packages/core/src/components/Carousel.css");
    const { container, settle } = mount(ui({ class: "x", "data-a": "1" }));
    // A long unbreakable word breaks inside its slide (not over the next), a padded
    // flex-basis % stays its border box, and the buttons take the control-height token.
    expect(getComputedStyle(container.querySelector(".ds-carousel")!).minWidth).toBe("0px");
    const item = getComputedStyle(container.querySelector(".ds-carousel__item")!);
    expect(item.overflowWrap).toBe("anywhere");
    expect(item.boxSizing).toBe("border-box");
    expect(item.minHeight).toBe("0px");
    const btn = getComputedStyle(container.querySelector(".ds-carousel__btn")!);
    expect(btn.boxSizing).toBe("border-box");
    expect(btn.width).toBe("32px");
    expect(btn.height).toBe("32px");
    // Previous starts off, before the first measure too.
    expect(isOff(btns(container)[0])).toBe(true);
    await settle();
    const root = container.querySelector(".ds-carousel")!;
    expect(root.getAttribute("role")).toBe("region");
    expect(root.getAttribute("aria-roledescription")).toBe("carousel");
    expect(root.className).toBe("ds-carousel ds-carousel--horizontal x");
    expect(root.getAttribute("data-orientation")).toBe("horizontal");
    expect(root.getAttribute("data-a")).toBe("1");
    const items = container.querySelectorAll(".ds-carousel__item");
    expect(items.length).toBe(3);
    expect(items[0].getAttribute("role")).toBe("group");
    expect(items[0].getAttribute("aria-roledescription")).toBe("slide");
    expect([...items].map((i) => i.getAttribute("aria-label"))).toEqual(["1 of 3", "2 of 3", "3 of 3"]);
    const vp = container.querySelector(".ds-carousel__viewport")!;
    expect(vp.hasAttribute("aria-live")).toBe(false);
    expect(vp.getAttribute("tabindex")).toBe("0");
    // No overflow: both buttons are off, but aria-disabled (still focusable), not disabled.
    const [prev, next] = btns(container);
    expect(prev.getAttribute("aria-label")).toBe("Previous slide");
    expect(next.getAttribute("aria-label")).toBe("Next slide");
    expect(isOff(prev)).toBe(true);
    expect(isOff(next)).toBe(true);
    expect(prev.disabled).toBe(false);

    let got: HTMLElement | undefined;
    const v = mount(() => (
      <Carousel orientation="vertical">
        <CarouselContent ref={(el: HTMLElement) => (got = el)}><CarouselItem aria-label="Cover">A</CarouselItem><CarouselItem>B</CarouselItem></CarouselContent>
      </Carousel>
    ));
    await v.settle();
    const vroot = v.container.querySelector(".ds-carousel")!;
    expect(vroot.className).toBe("ds-carousel ds-carousel--vertical");
    expect(vroot.getAttribute("data-orientation")).toBe("vertical");
    expect(vroot.hasAttribute("orientation")).toBe(false);
    expect([...v.container.querySelectorAll(".ds-carousel__item")].map((i) => i.getAttribute("aria-label"))).toEqual(["Cover", "2 of 2"]);
    expect(got).toBe(v.container.querySelector(".ds-carousel__viewport"));
    // Degenerate props draw the defaults, not unstyled or unnamed markup: an unknown orientation reads as
    // horizontal, non-string/blank class/id/title/aria-label draw nothing, a blank slide label still gets
    // its "n of m" label, a button's `type` never becomes a submit and "false" (a string) does not disable it.
    const bad = mount(() => (
      <Carousel orientation={"diagonal" as never} class={123 as never} id="   " title="" aria-label="  " role="bogus">
        <CarouselContent class={42 as never} id=" " aria-label=" ">
          <CarouselItem class={{} as never} aria-label=" " id=" ">One</CarouselItem>
          <CarouselItem>Two</CarouselItem>
        </CarouselContent>
        <CarouselPrevious class={123 as never} type="submit" aria-label=" " disabled={"false" as never} />
        <CarouselNext />
      </Carousel>
    ));
    await bad.settle();
    const broot = bad.container.querySelector(".ds-carousel")!;
    expect(broot.className).toBe("ds-carousel ds-carousel--horizontal");
    expect(broot.getAttribute("data-orientation")).toBe("horizontal");
    expect(broot.getAttribute("role")).toBe("region");
    expect(broot.getAttribute("aria-roledescription")).toBe("carousel");
    expect(broot.hasAttribute("id")).toBe(false);
    expect(broot.hasAttribute("title")).toBe(false);
    expect(broot.hasAttribute("aria-label")).toBe(false);
    const bvp = bad.container.querySelector(".ds-carousel__viewport")!;
    expect(bvp.className).toBe("ds-carousel__viewport");
    expect(bvp.hasAttribute("id")).toBe(false);
    expect(bvp.hasAttribute("aria-label")).toBe(false);
    const bitems = [...bad.container.querySelectorAll(".ds-carousel__item")];
    expect(bitems.map((i) => i.getAttribute("aria-label"))).toEqual(["1 of 2", "2 of 2"]);
    expect(bitems[0].className).toBe("ds-carousel__item");
    expect(bitems[0].hasAttribute("id")).toBe(false);
    const [bprev, bnext] = btns(bad.container);
    expect([bprev.type, bnext.type]).toEqual(["button", "button"]);
    expect([bprev.getAttribute("aria-label"), bnext.getAttribute("aria-label")]).toEqual(["Previous slide", "Next slide"]);
    expect(bprev.className).toBe("ds-carousel__btn ds-carousel__btn--prev");
    expect(bprev.disabled).toBe(false);
    // The base button rule carries the horizontal centring, so the pager is positioned even without an orientation class.
    expect(getComputedStyle(bprev).top).toBe("50%");
  });
  it("buttons page to the neighbouring slide, rapid clicks step from the in-flight target, and a focused button keeps focus at the end", async () => {
    const { container, user } = mount(ui());
    const { scrollTo, land } = layout(container);
    const [prev, next] = btns(container);
    expect(isOff(prev)).toBe(true);
    expect(isOff(next)).toBe(false);
    next.focus();
    await user.keyboard("{Enter}");
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
    land();
    expect(isOff(prev)).toBe(false);
    expect(status(container)).toBe("Slide 2 of 3");
    await user.click(prev);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
    land();
    scrollTo.mockClear();
    // The second click steps on from where the first is heading, not from the mid-animation position.
    await user.click(next);
    await user.click(next);
    expect(scrollTo.mock.calls.map((c) => c[0])).toEqual([{ left: 100 }, { left: 200 }]);
    // Heading for the last slide: Next is already off, and further clicks do nothing.
    expect(isOff(next)).toBe(true);
    await user.click(next);
    expect(scrollTo).toHaveBeenCalledTimes(2);
    land();
    expect(isOff(next)).toBe(true);
    expect(next.disabled).toBe(false);
    expect(document.activeElement).toBe(next);
    expect(status(container)).toBe("Slide 3 of 3");
  });
  it.each([
    { orientation: "horizontal", size: 100, axis: "left", prev: "ArrowLeft", next: "ArrowRight", cross: "ArrowDown" },
    { orientation: "vertical", size: 50, axis: "top", prev: "ArrowUp", next: "ArrowDown", cross: "ArrowRight" },
  ] as const)("$orientation: arrow keys, Home and End on the viewport; modified and cross-axis arrows do nothing", async ({ orientation, size, axis, prev, next, cross }) => {
    const { container, user } = mount(ui({ orientation }));
    const { vp, scrollTo, land } = layout(container, { size, vertical: orientation === "vertical" });
    vp.focus();
    await user.keyboard(`{Alt>}{${next}}{/Alt}{Control>}{${next}}{/Control}{Meta>}{${next}}{/Meta}{Shift>}{${next}}{/Shift}{${cross}}`);
    expect(scrollTo).not.toHaveBeenCalled();
    await user.keyboard(`{${next}}`);
    expect(scrollTo).toHaveBeenLastCalledWith({ [axis]: size });
    land();
    await user.keyboard(`{${prev}}`);
    expect(scrollTo).toHaveBeenLastCalledWith({ [axis]: 0 });
    land();
    await user.keyboard("{End}");
    expect(scrollTo).toHaveBeenLastCalledWith({ [axis]: 2 * size });
    land();
    await user.keyboard("{Home}");
    expect(scrollTo).toHaveBeenLastCalledWith({ [axis]: 0 });
  });
  it("focusing a control in a hidden slide scrolls that slide into view, and leaves arrow keys to the control", async () => {
    const { container, user } = mount(ui({}, () => <input aria-label="Note" value="hello" />));
    const { scrollTo } = layout(container);
    const input = container.querySelector("input")!;
    input.focus();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 200 });
    scrollTo.mockClear();
    input.setSelectionRange(5, 5);
    await user.keyboard("{ArrowLeft}{ArrowRight}{ArrowLeft}");
    expect(scrollTo).not.toHaveBeenCalled();
    expect(input.selectionStart).toBe(4);
  });
  // The pointer may cancel the scroll before it starts, so no scroll event comes to reset the buttons.
  it.each(["wheel", "touchstart", "pointerdown"])("a %s on the viewport cancels the in-flight target and resets the buttons", async (type) => {
    const { container, user } = mount(ui());
    const { vp, scrollTo } = layout(container);
    const [prev, next] = btns(container);
    await user.click(next);
    expect(isOff(prev)).toBe(false); // optimistic: heading for slide 2
    vp.dispatchEvent(new Event(type));
    flush();
    expect(isOff(prev)).toBe(true); // never left slide 1
    await user.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
  });
  // At rest, Chrome usually re-snaps when the slides change size, but not always: Bombadil saw "Project cards" stay at
  // 711px (slide 4 at 237px) after the docs menu removed the page's scrollbar and the slides grew to 252px.
  it.each([
    { when: "mid-scroll", how: "click", at: 0, want: { left: 150, behavior: "instant" } },
    { when: "at rest after a button scroll", how: "click and land", at: 100, want: { left: 150, behavior: "instant" } },
    { when: "at rest after the user's own scroll", how: "swipe", at: 200, want: { left: 300, behavior: "instant" } },
    { when: "at rest where the browser re-snapped", how: "click and land", at: 150, want: null },
  ])("a resize $when keeps the same slide in view", async ({ how, at, want }) => {
    const resize = stubResizeObserver();
    const { container, user } = mount(ui());
    const { vp, scrollTo, land } = layout(container);
    if (how === "swipe") {
      vp.scrollLeft = 200; // to slide 3
      vp.dispatchEvent(new Event("scroll"));
      vp.dispatchEvent(new Event("scrollend"));
      flush();
    } else {
      await user.click(btns(container)[1]);
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 100 });
      if (how === "click and land") land(); // at rest on slide 2 (100px)
    }
    layout(container, { size: 150 }); // slides are now 150px wide
    vp.scrollTo = scrollTo as any;
    vp.scrollLeft = at; // where the browser left the scroller
    const calls = scrollTo.mock.calls.length;
    resize();
    if (want) expect(scrollTo).toHaveBeenLastCalledWith(want);
    else expect(scrollTo).toHaveBeenCalledTimes(calls);
  });
  it("re-checks overflow on resize and slide changes; disconnects on unmount", async () => {
    const disconnect = vi.fn();
    const resize = stubResizeObserver(disconnect);
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(ui(), host);
    flush();
    const vp = host.querySelector<HTMLElement>(".ds-carousel__viewport")!;
    const next = host.querySelector<HTMLButtonElement>(".ds-carousel__btn--next")!;
    expect(isOff(next)).toBe(true);
    geom(vp, { clientWidth: 100, scrollWidth: 300, scrollLeft: 0 });
    resize();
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
  });
});
