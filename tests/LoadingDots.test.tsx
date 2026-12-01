import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { LoadingDots } from "../src/components/LoadingDots";

const el = (c: HTMLElement) => c.querySelector(".ds-loading-dots")!;
describe("LoadingDots", () => {
  it("status role and default label", () => {
    const { container } = mount(() => <LoadingDots />);
    expect(el(container).getAttribute("role")).toBe("status");
    expect(el(container).getAttribute("aria-label")).toBe("Loading");
  });
  it("custom label", () => {
    expect(el(mount(() => <LoadingDots label="Thinking" />).container).getAttribute("aria-label")).toBe("Thinking");
  });
  it("renders three hidden dots", () => {
    const dots = mount(() => <LoadingDots />).container.querySelectorAll(".ds-loading-dots__dot");
    expect(dots.length).toBe(3);
    dots.forEach((x) => expect(x.getAttribute("aria-hidden")).toBe("true"));
  });
  it("size default and variants", () => {
    expect(el(mount(() => <LoadingDots />).container).className).toContain("ds-loading-dots--md");
    expect(el(mount(() => <LoadingDots size="lg" />).container).classList.contains("ds-loading-dots--lg")).toBe(true);
    expect(el(mount(() => <LoadingDots size="sm" />).container).classList.contains("ds-loading-dots--sm")).toBe(true);
  });
  it("merges class and attrs", () => {
    const e = el(mount(() => <LoadingDots class="c" data-z="1" />).container);
    expect(e.classList.contains("c")).toBe(true);
    expect(e.getAttribute("data-z")).toBe("1");
  });
  it("exact class and omitted props are not leaked", () => {
    const e = el(mount(() => <LoadingDots size="sm" label="L" />).container);
    expect(e.className.trim()).toBe("ds-loading-dots ds-loading-dots--sm");
    expect(e.hasAttribute("size")).toBe(false);
    expect(e.getAttribute("aria-label")).toBe("L");
    expect(el(mount(() => <LoadingDots />).container).className.trim()).toBe("ds-loading-dots ds-loading-dots--md");
  });
});
