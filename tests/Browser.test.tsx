import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Browser } from "../src/components/Browser";

describe("Browser", () => {
  it("renders body children and decorative bar with 3 dots", () => {
    const { container } = mount(() => <Browser><p class="kid">hi</p></Browser>);
    expect(container.querySelector(".ds-browser__body .kid")!.textContent).toBe("hi");
    const bar = container.querySelector(".ds-browser__bar")!;
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.querySelectorAll(".ds-browser__dots i").length).toBe(3);
  });
  it("shows url only when provided", () => {
    const a = mount(() => <Browser />);
    expect(a.container.querySelector(".ds-browser__url")).toBeNull();
    const b = mount(() => <Browser url="example.com" />);
    expect(b.container.querySelector(".ds-browser__url")!.textContent).toBe("example.com");
  });
  it("merges class and forwards attrs without leaking url", () => {
    const { container } = mount(() => <Browser class="c" id="b" url="u" />);
    const el = container.firstElementChild!;
    expect(el.className).toContain("ds-browser");
    expect(el.className).toContain("c");
    expect(el.id).toBe("b");
    expect(el.hasAttribute("url")).toBe(false);
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <Browser url="u" class="k">kid</Browser>);
    expect([...container.firstElementChild!.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(mount(() => <Browser />).container.firstElementChild!.className.trim()).toBe("ds-browser");
  });
});
