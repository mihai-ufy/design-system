import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../src/components/Carousel";

const ui = (p: any = {}) => () => (
  <Carousel {...p}>
    <CarouselContent>
      <CarouselItem>One</CarouselItem><CarouselItem>Two</CarouselItem><CarouselItem>Three</CarouselItem>
    </CarouselContent>
    <CarouselPrevious /><CarouselNext />
  </Carousel>
);
const geom = (v: HTMLElement, o: Record<string, number>) =>
  Object.entries(o).forEach(([k, val]) => Object.defineProperty(v, k, { configurable: true, writable: true, value: val }));

describe("Carousel", () => {
  it("has region/carousel and slide ARIA", () => {
    const { container } = mount(ui());
    const root = container.querySelector(".ds-carousel")!;
    expect(root.getAttribute("role")).toBe("region");
    expect(root.getAttribute("aria-roledescription")).toBe("carousel");
    const items = container.querySelectorAll(".ds-carousel__item");
    expect(items.length).toBe(3);
    expect(items[0].getAttribute("role")).toBe("group");
    expect(items[0].getAttribute("aria-roledescription")).toBe("slide");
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
  it("buttons have labels and are disabled without overflow", () => {
    const { container } = mount(ui());
    const [prev, next] = container.querySelectorAll<HTMLButtonElement>(".ds-carousel__btn");
    expect(prev.getAttribute("aria-label")).toBe("Previous slide");
    expect(next.getAttribute("aria-label")).toBe("Next slide");
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });
  it("next scrolls by viewport width and enables after scroll event", async () => {
    const { container, user, settle } = mount(ui());
    const vp = container.querySelector<HTMLElement>(".ds-carousel__viewport")!;
    geom(vp, { clientWidth: 100, scrollWidth: 300, scrollLeft: 0 });
    vp.scrollBy = vi.fn() as any;
    vp.dispatchEvent(new Event("scroll"));
    await settle();
    const [prev, next] = container.querySelectorAll<HTMLButtonElement>(".ds-carousel__btn");
    expect(next.disabled).toBe(false);
    expect(prev.disabled).toBe(true);
    await user.click(next);
    expect(vp.scrollBy).toHaveBeenCalledWith({ left: 100 });
    geom(vp, { scrollLeft: 100 });
    vp.dispatchEvent(new Event("scroll"));
    await settle();
    expect(prev.disabled).toBe(false);
    await user.click(prev);
    expect(vp.scrollBy).toHaveBeenLastCalledWith({ left: -100 });
  });
  it("arrow keys scroll (horizontal)", async () => {
    const { container, user, settle } = mount(ui());
    const vp = container.querySelector<HTMLElement>(".ds-carousel__viewport")!;
    geom(vp, { clientWidth: 100, scrollWidth: 300 });
    vp.scrollBy = vi.fn() as any;
    vp.focus();
    await user.keyboard("{ArrowRight}");
    expect(vp.scrollBy).toHaveBeenCalledWith({ left: 100 });
    await user.keyboard("{ArrowLeft}");
    expect(vp.scrollBy).toHaveBeenLastCalledWith({ left: -100 });
    await settle();
  });
  it("vertical uses top/ArrowDown", async () => {
    const { container, user } = mount(ui({ orientation: "vertical" }));
    const vp = container.querySelector<HTMLElement>(".ds-carousel__viewport")!;
    geom(vp, { clientHeight: 50, scrollHeight: 150 });
    vp.scrollBy = vi.fn() as any;
    vp.focus();
    await user.keyboard("{ArrowDown}");
    expect(vp.scrollBy).toHaveBeenCalledWith({ top: 50 });
    await user.keyboard("{ArrowRight}");
    expect(vp.scrollBy).toHaveBeenCalledTimes(1);
  });
  it("viewport is focusable", () => {
    const { container } = mount(ui());
    expect(container.querySelector(".ds-carousel__viewport")!.getAttribute("tabindex")).toBe("0");
  });
  it("re-checks overflow when the viewport is resized (ref runs before layout)", async () => {
    const cbs: (() => void)[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { cbs.push(cb); } observe() {} disconnect() {} });
    try {
      const { container, settle } = mount(ui());
      const vp = container.querySelector<HTMLElement>(".ds-carousel__viewport")!;
      const next = container.querySelector<HTMLButtonElement>(".ds-carousel__btn--next")!;
      expect(next.disabled).toBe(true);
      geom(vp, { clientWidth: 100, scrollWidth: 300, scrollLeft: 0 });
      cbs.forEach((cb) => cb());
      await settle();
      expect(next.disabled).toBe(false);
    } finally { vi.unstubAllGlobals(); }
  });
});
