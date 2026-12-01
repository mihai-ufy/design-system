import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Separator } from "../src/components/Separator";

const el = (c: HTMLElement) => c.querySelector(".ds-separator")!;
describe("Separator", () => {
  it("is decorative by default: role=none, no aria-orientation", () => {
    const { container } = mount(() => <Separator />);
    expect(el(container).getAttribute("role")).toBe("none");
    expect(el(container).hasAttribute("aria-orientation")).toBe(false);
  });
  it("semantic horizontal: role=separator without aria-orientation (implicit)", () => {
    const { container } = mount(() => <Separator decorative={false} />);
    expect(el(container).getAttribute("role")).toBe("separator");
    expect(el(container).hasAttribute("aria-orientation")).toBe(false);
  });
  it("semantic vertical sets aria-orientation", () => {
    const { container } = mount(() => <Separator decorative={false} orientation="vertical" />);
    expect(el(container).getAttribute("role")).toBe("separator");
    expect(el(container).getAttribute("aria-orientation")).toBe("vertical");
  });
  it("orientation modifier class and data attribute", () => {
    const h = el(mount(() => <Separator />).container);
    expect(h.classList.contains("ds-separator--horizontal")).toBe(true);
    expect(h.getAttribute("data-orientation")).toBe("horizontal");
    const v = el(mount(() => <Separator orientation="vertical" />).container);
    expect(v.classList.contains("ds-separator--vertical")).toBe(true);
    expect(v.getAttribute("data-orientation")).toBe("vertical");
  });
  it("merges class and attributes; does not leak props", () => {
    const { container } = mount(() => <Separator class="x" data-a="1" decorative={false} orientation="vertical" />);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("decorative")).toBe(false);
    expect(el(container).hasAttribute("orientation")).toBe(false);
  });
  it("exact class", () => {
    const { container } = mount(() => <Separator />);
    expect(el(container).className.trim()).toBe("ds-separator ds-separator--horizontal");
  });
});
