import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Button } from "../src/components/Button";

const btn = (c: HTMLElement) => c.querySelector("button")!;

describe("Button", () => {
  it("renders label and defaults", () => {
    const { container } = mount(() => <Button>Save</Button>);
    const b = btn(container);
    expect(b.textContent).toBe("Save");
    expect(b.type).toBe("button");
    expect(b.className).toContain("ds-btn--primary");
    expect(b.className).toContain("ds-btn--md");
    expect(b.className).toContain("ds-btn--square");
    expect(b.className.trim()).toBe("ds-btn ds-btn--primary ds-btn--md ds-btn--square");
    expect(b.className).not.toContain("ds-btn--loading");
    expect(b.className).not.toContain("ds-btn--full");
    expect(b.disabled).toBe(false);
    expect(b.hasAttribute("aria-busy")).toBe(false);
    expect(b.querySelector(".ds-btn__spinner")).toBeNull();
    expect(b.querySelector(".ds-btn__affix")).toBeNull();
  });
  it("applies variant, size, shape, fullWidth and custom class", () => {
    const { container } = mount(() => <Button variant="danger" size="lg" shape="pill" fullWidth class="extra">x</Button>);
    const c = btn(container).className;
    for (const k of ["ds-btn--danger", "ds-btn--lg", "ds-btn--pill", "ds-btn--full", "extra"]) expect(c).toContain(k);
    const m = mount(() => <Button variant="ghost" size="sm" shape="circle">x</Button>);
    const c2 = m.container.querySelector("button")!.className;
    for (const k of ["ds-btn--ghost", "ds-btn--sm", "ds-btn--circle"]) expect(c2).toContain(k);
  });
  it("clicks and respects disabled/loading", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <><Button onClick={fn}>a</Button><Button disabled onClick={fn}>b</Button><Button loading onClick={fn}>c</Button></>);
    const [a, b, c] = Array.from(container.querySelectorAll("button"));
    await user.click(a); await user.click(b); await user.click(c);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(c.getAttribute("aria-busy")).toBe("true");
    expect(c.disabled).toBe(true);
    expect(c.className).toContain("ds-btn--loading");
    expect(c.querySelector(".ds-btn__spinner")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("activates with keyboard Enter and Space", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Button onClick={fn}>k</Button>);
    await user.tab();
    expect(document.activeElement).toBe(btn(container));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it("disabled button is not focusable", async () => {
    const { container, user } = mount(() => <Button disabled>d</Button>);
    await user.tab();
    expect(document.activeElement).not.toBe(btn(container));
  });
  it("renders prefix and suffix around the label in order", () => {
    const { container } = mount(() => <Button prefix={<i data-t="p" />} suffix={<i data-t="s" />}>Go</Button>);
    const kids = Array.from(btn(container).children);
    expect(kids.map((k) => k.className)).toEqual(["ds-btn__affix", "ds-btn__label", "ds-btn__affix"]);
    expect(kids[0].querySelector("[data-t=p]")).not.toBeNull();
    expect(kids[2].querySelector("[data-t=s]")).not.toBeNull();
  });
  it("icon-only button has no label span", () => {
    const { container } = mount(() => <Button aria-label="Add" prefix={<i />} shape="circle" />);
    expect(container.querySelector(".ds-btn__label")).toBeNull();
    expect(btn(container).getAttribute("aria-label")).toBe("Add");
  });
  it("does not leak component props to the DOM", () => {
    const { container } = mount(() => <Button variant="danger" size="lg" shape="pill" loading fullWidth prefix="p" suffix="s">x</Button>);
    const b = btn(container);
    for (const a of ["variant", "size", "shape", "loading", "prefix", "suffix", "fullwidth", "fullWidth", "children"]) expect(b.hasAttribute(a)).toBe(false);
    expect(b.className.trim()).toBe("ds-btn ds-btn--danger ds-btn--lg ds-btn--pill ds-btn--loading ds-btn--full");
  });
  it("passes through attributes and allows type override", () => {
    const { container } = mount(() => <Button type="submit" data-x="1" title="t">s</Button>);
    expect(btn(container).type).toBe("submit");
    expect(btn(container).getAttribute("data-x")).toBe("1");
    expect(btn(container).title).toBe("t");
  });
});
