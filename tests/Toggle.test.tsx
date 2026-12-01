import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Toggle } from "../src/components/Toggle";

const btn = (c: HTMLElement) => c.querySelector("button")!;

describe("Toggle", () => {
  it("defaults to unpressed with default classes", () => {
    const { container } = mount(() => <Toggle>B</Toggle>);
    const b = btn(container);
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-pressed")).toBe("false");
    expect(b.className).toContain("ds-toggle--default");
    expect(b.className).toContain("ds-toggle--md");
    expect(b.className.trim()).toBe("ds-toggle ds-toggle--default ds-toggle--md");
  });
  it("does not leak component props to the DOM", () => {
    const { container } = mount(() => <Toggle pressed defaultPressed variant="outline" size="lg" onChange={() => {}}>B</Toggle>);
    const b = btn(container);
    for (const a of ["pressed", "defaultpressed", "variant", "size", "onchange"]) expect(b.hasAttribute(a)).toBe(false);
  });
  it("applies variant, size, class", () => {
    const { container } = mount(() => <Toggle variant="outline" size="lg" class="zz">B</Toggle>);
    for (const k of ["ds-toggle--outline", "ds-toggle--lg", "zz"]) expect(btn(container).className).toContain(k);
    const m = mount(() => <Toggle size="sm">B</Toggle>);
    expect(m.container.querySelector("button")!.className).toContain("ds-toggle--sm");
  });
  it("uncontrolled: toggles on click, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Toggle onChange={fn}>B</Toggle>);
    await user.click(btn(container)); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
    expect(fn).toHaveBeenLastCalledWith(true);
    await user.click(btn(container)); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("false");
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it("defaultPressed starts pressed", () => {
    const { container } = mount(() => <Toggle defaultPressed>B</Toggle>);
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
  });
  it("controlled: follows pressed prop", async () => {
    const fn = vi.fn();
    const [p, setP] = createSignal(false);
    const { container, user } = mount(() => <Toggle pressed={p()} onChange={fn}>B</Toggle>);
    expect(btn(container).getAttribute("aria-pressed")).toBe("false");
    setP(true); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenCalledWith(false);
  });
  it("calls user onClick and still toggles", async () => {
    const click = vi.fn();
    const { container, user } = mount(() => <Toggle onClick={click}>B</Toggle>);
    await user.click(btn(container)); await settle();
    expect(click).toHaveBeenCalledTimes(1);
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
  });
  it("keyboard Enter/Space toggles", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Toggle onChange={fn}>B</Toggle>);
    await user.tab();
    await user.keyboard("{Enter}"); await user.keyboard(" ");
    expect(fn.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });
  it("disabled does not toggle", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Toggle disabled onChange={fn}>B</Toggle>);
    await user.click(btn(container));
    expect(fn).not.toHaveBeenCalled();
    expect(btn(container).disabled).toBe(true);
  });
  it("passes aria-label through", () => {
    const { container } = mount(() => <Toggle aria-label="Bold">B</Toggle>);
    expect(btn(container).getAttribute("aria-label")).toBe("Bold");
  });
});
