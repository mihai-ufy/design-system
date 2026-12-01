import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Marker, MarkerIcon, MarkerContent } from "../src/components/ai/Marker";

const el = (c: HTMLElement) => c.querySelector(".ds-marker")!;
describe("Marker", () => {
  it("renders default variant with exact class", () => {
    const { container } = mount(() => <Marker>Hi</Marker>);
    expect(el(container).className.trim()).toBe("ds-marker ds-marker--default");
    expect(el(container).getAttribute("data-variant")).toBe("default");
    expect(el(container).textContent).toBe("Hi");
  });
  it("variant classes", () => {
    for (const v of ["border", "separator"] as const) {
      const { container } = mount(() => <Marker variant={v} />);
      expect(el(container).classList.contains(`ds-marker--${v}`)).toBe(true);
      expect(el(container).getAttribute("data-variant")).toBe(v);
    }
  });
  it("does not add role by default (labeled separator stays readable)", () => {
    const { container } = mount(() => <Marker variant="separator">Today</Marker>);
    expect(el(container).hasAttribute("role")).toBe(false);
  });
  it("forwards role/aria, merges class, no prop leak", () => {
    const { container } = mount(() => <Marker role="status" aria-live="polite" class="x" variant="border" />);
    expect(el(container).getAttribute("role")).toBe("status");
    expect(el(container).getAttribute("aria-live")).toBe("polite");
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).hasAttribute("variant")).toBe(false);
  });
  it("icon is aria-hidden and merges class", () => {
    const { container } = mount(() => <Marker><MarkerIcon class="i">*</MarkerIcon></Marker>);
    const i = container.querySelector(".ds-marker__icon")!;
    expect(i.getAttribute("aria-hidden")).toBe("true");
    expect(i.classList.contains("i")).toBe(true);
  });
  it("content shimmer modifier", () => {
    const a = mount(() => <MarkerContent class="c">A</MarkerContent>).container.querySelector(".ds-marker__content")!;
    expect(a.classList.contains("ds-marker__content--shimmer")).toBe(false);
    expect(a.classList.contains("c")).toBe(true);
    const b = mount(() => <MarkerContent shimmer>B</MarkerContent>).container.querySelector(".ds-marker__content")!;
    expect(b.classList.contains("ds-marker__content--shimmer")).toBe(true);
    expect(b.hasAttribute("shimmer")).toBe(false);
  });
});
