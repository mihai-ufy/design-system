import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { AspectRatio } from "../src/components/AspectRatio";

const el = (c: HTMLElement) => c.querySelector(".ds-aspect-ratio") as HTMLElement;
describe("AspectRatio", () => {
  it("defaults to ratio 1", () => {
    const { container } = mount(() => <AspectRatio />);
    expect(el(container).style.getPropertyValue("--ds-aspect-ratio")).toBe("1");
  });
  it("applies a custom ratio", () => {
    const { container } = mount(() => <AspectRatio ratio={16 / 9} />);
    expect(Number(el(container).style.getPropertyValue("--ds-aspect-ratio"))).toBeCloseTo(16 / 9);
  });
  it("class has no trailing space", () => {
    expect(el(mount(() => <AspectRatio />).container).className).toBe("ds-aspect-ratio");
  });
  it("renders children", () => {
    const { container } = mount(() => <AspectRatio><img alt="x" /></AspectRatio>);
    expect(el(container).querySelector("img")).not.toBeNull();
  });
  it("merges class and attributes without leaking ratio", () => {
    const { container } = mount(() => <AspectRatio ratio={2} class="x" data-a="1" />);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("ratio")).toBe(false);
  });
  it("preserves user style object", () => {
    const { container } = mount(() => <AspectRatio ratio={2} style={{ width: "50px" }} />);
    expect(el(container).style.width).toBe("50px");
    expect(el(container).style.getPropertyValue("--ds-aspect-ratio")).toBe("2");
  });
});
