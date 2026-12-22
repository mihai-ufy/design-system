import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { KeyboardInput } from "../packages/core/src/components/KeyboardInput";

describe("KeyboardInput", () => {
  it("renders children in a single kbd, md by default, passes attributes through and renders nothing when blank", () => {
    const { container } = mount(() => <KeyboardInput>Esc</KeyboardInput>);
    const k = container.querySelector("kbd")!;
    expect(k.textContent).toBe("Esc");
    expect(k.classList.contains("ds-kbd")).toBe(true);
    expect(k.classList.contains("ds-kbd--md")).toBe(true);
    expect(container.querySelector(".ds-kbd-group")).toBeNull();

    // An unknown size has no stylesheet, so it reads as the md default it draws as.
    for (const size of ["lg", "", "SM"] as const) {
      const bad = mount(() => <KeyboardInput size={size as "sm"}>Esc</KeyboardInput>);
      expect(bad.container.querySelector("kbd")!.className).toBe("ds-kbd ds-kbd--md");
    }

    const sm = mount(() => <KeyboardInput size="sm" class="foo" data-testid="a" aria-label="Escape">Esc</KeyboardInput>);
    const sk = sm.container.querySelector("kbd")!;
    expect(sk.getAttribute("data-testid")).toBe("a");
    expect(sk.getAttribute("aria-label")).toBe("Escape");
    expect(sk.classList.contains("foo")).toBe(true);
    expect(sk.classList.contains("ds-kbd--sm")).toBe(true);

    for (const ui of [() => <KeyboardInput />, () => <KeyboardInput>  </KeyboardInput>]) {
      expect(mount(ui).container.querySelector("kbd")).toBeNull();
    }
  });

  it("renders one kbd per key in a group, ignoring children, and drops degenerate keys", () => {
    const { container } = mount(() => <KeyboardInput keys={["⌘", "K"]} size="sm" class="x">ignored</KeyboardInput>);
    const g = container.querySelector(".ds-kbd-group")!;
    expect(g).toBeTruthy();
    const ks = Array.from(g.querySelectorAll("kbd"));
    expect(ks.map((k) => k.textContent)).toEqual(["⌘", "K"]);
    ks.forEach((k) => { expect(k.classList.contains("ds-kbd--sm")).toBe(true); expect(k.classList.contains("x")).toBe(true); });
    expect(g.textContent).not.toContain("ignored");

    // Blank, non-string, padded and repeated keys draw no cap; a usable child still wins when no key survives.
    const cleaned = mount(() => <KeyboardInput keys={["", "  ", 42, null, " K ", "K"] as unknown as string[]} />);
    expect(Array.from(cleaned.container.querySelectorAll("kbd")).map((k) => k.textContent)).toEqual(["K"]);
    const dupes = mount(() => <KeyboardInput keys={["Ctrl", "Ctrl", "K"]} />);
    expect(Array.from(dupes.container.querySelectorAll("kbd")).map((k) => k.textContent)).toEqual(["Ctrl", "K"]);
    const fallback = mount(() => <KeyboardInput keys={[]} >Esc</KeyboardInput>);
    expect(fallback.container.querySelector("kbd")!.textContent).toBe("Esc");
    expect(fallback.container.querySelector(".ds-kbd-group")).toBeNull();
    const notArray = mount(() => <KeyboardInput keys={"⌘K" as unknown as string[]}>Esc</KeyboardInput>);
    expect(notArray.container.querySelector("kbd")!.textContent).toBe("Esc");
    for (const ui of [() => <KeyboardInput keys={[]} />, () => <KeyboardInput keys={["", "  "]} />]) {
      const empty = mount(ui);
      expect(empty.container.querySelector("kbd")).toBeNull();
      expect(empty.container.querySelector(".ds-kbd-group")).toBeNull();
    }
  });

  it("passes attributes to the group wrapper and leaks no component props as DOM attributes", () => {
    const { container } = mount(() => <KeyboardInput keys={["A"]} size="sm" data-testid="g" />);
    const g = container.querySelector(".ds-kbd-group")!;
    expect(g.getAttribute("data-testid")).toBe("g");
    expect(g.hasAttribute("keys")).toBe(false);
    expect(g.hasAttribute("size")).toBe(false);
    expect(g.className).toBe("ds-kbd-group");
    const single = mount(() => <KeyboardInput size="sm">x</KeyboardInput>);
    const k = single.container.querySelector("kbd")!;
    expect(k.hasAttribute("size")).toBe(false);
    expect(k.className).toBe("ds-kbd ds-kbd--sm");
  });
});
