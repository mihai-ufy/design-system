import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { KeyboardInput } from "../src/components/KeyboardInput";

describe("KeyboardInput", () => {
  it("renders children in a single kbd with md default", () => {
    const { container } = mount(() => <KeyboardInput>Esc</KeyboardInput>);
    const k = container.querySelector("kbd")!;
    expect(k.textContent).toBe("Esc");
    expect(k.classList.contains("ds-kbd")).toBe(true);
    expect(k.classList.contains("ds-kbd--md")).toBe(true);
    expect(container.querySelector(".ds-kbd-group")).toBeNull();
  });
  it("renders one kbd per key inside a group, ignoring children", () => {
    const { container } = mount(() => <KeyboardInput keys={["⌘", "K"]} size="sm" class="x">ignored</KeyboardInput>);
    const g = container.querySelector(".ds-kbd-group")!;
    expect(g).toBeTruthy();
    const ks = Array.from(g.querySelectorAll("kbd"));
    expect(ks.map((k) => k.textContent)).toEqual(["⌘", "K"]);
    ks.forEach((k) => { expect(k.classList.contains("ds-kbd--sm")).toBe(true); expect(k.classList.contains("x")).toBe(true); });
    expect(g.textContent).not.toContain("ignored");
  });
  it("passes through attributes and custom class", () => {
    const { container } = mount(() => <KeyboardInput size="sm" class="foo" data-testid="a" aria-label="Escape">Esc</KeyboardInput>);
    const k = container.querySelector("kbd")!;
    expect(k.getAttribute("data-testid")).toBe("a");
    expect(k.getAttribute("aria-label")).toBe("Escape");
    expect(k.classList.contains("foo")).toBe(true);
    expect(k.classList.contains("ds-kbd--sm")).toBe(true);
  });
  it("passes attributes to the group wrapper", () => {
    const { container } = mount(() => <KeyboardInput keys={["A"]} data-testid="g" />);
    expect(container.querySelector(".ds-kbd-group")!.getAttribute("data-testid")).toBe("g");
  });
  it("does not leak component props as DOM attributes and adds no stray class", () => {
    const a = mount(() => <KeyboardInput size="sm">x</KeyboardInput>);
    const k = a.container.querySelector("kbd")!;
    expect(k.hasAttribute("size")).toBe(false);
    expect(k.className.trim()).toBe("ds-kbd ds-kbd--sm");
    const b = mount(() => <KeyboardInput keys={["A"]} size="sm" />);
    const g = b.container.querySelector(".ds-kbd-group")!;
    expect(g.hasAttribute("keys")).toBe(false);
    expect(g.hasAttribute("size")).toBe(false);
    expect(g.className).toBe("ds-kbd-group");
  });
});
