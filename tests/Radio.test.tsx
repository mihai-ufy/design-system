import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Radio } from "../src/components/Radio";

const opts = [
  { value: "a", label: "Alpha", description: "first" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input"));

describe("Radio", () => {
  it("renders radiogroup with options and defaults", () => {
    const { container } = mount(() => <Radio options={opts} />);
    const g = container.querySelector("[role=radiogroup]")!;
    expect(g.className).toContain("ds-radio--md");
    expect(g.className).toContain("ds-radio--vertical");
    expect(inputs(container).length).toBe(3);
    expect(inputs(container).every((i) => !i.checked)).toBe(true);
    expect(g.hasAttribute("aria-labelledby")).toBe(false);
    expect(g.hasAttribute("aria-describedby")).toBe(false);
    expect(g.hasAttribute("aria-invalid")).toBe(false);
    expect(g.hasAttribute("aria-required")).toBe(false);
    expect(container.querySelectorAll(".ds-radio__description").length).toBe(1);
    expect(container.querySelector(".ds-field__hint, .ds-field__error")).toBeNull();
    expect(g.className.trim()).toBe("ds-radio ds-radio--md ds-radio--vertical");
  });
  it("group is labelled by label", () => {
    const { container } = mount(() => <Radio options={opts} label="Pick" />);
    const g = container.querySelector("[role=radiogroup]")!;
    const l = container.querySelector(".ds-field__label")!;
    expect(l.textContent).toBe("Pick");
    expect(g.getAttribute("aria-labelledby")).toBe(l.id);
  });
  it("all inputs share name; custom name used", () => {
    const { container } = mount(() => <Radio options={opts} name="grp" />);
    expect(inputs(container).every((i) => i.name === "grp")).toBe(true);
    const m = mount(() => <Radio options={opts} />);
    const names = new Set(inputs(m.container).map((i) => i.name));
    expect(names.size).toBe(1);
    expect([...names][0]).toMatch(/^ds-radio-/);
  });
  it("uncontrolled selection fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Radio options={opts} onChange={fn} />);
    await user.click(container.querySelectorAll(".ds-radio__item")[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(inputs(container)[1].checked).toBe(true);
    await user.click(container.querySelectorAll(".ds-radio__item")[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    expect(inputs(container)[1].checked).toBe(false);
  });
  it("defaultValue preselects", () => {
    const { container } = mount(() => <Radio options={opts} defaultValue="b" />);
    expect(inputs(container).map((i) => i.checked)).toEqual([false, true, false]);
  });
  it("controlled value", async () => {
    const [v, setV] = createSignal("a");
    const { container } = mount(() => <Radio options={opts} value={v()} />);
    expect(inputs(container)[0].checked).toBe(true);
    setV("b"); await settle();
    expect(inputs(container).map((i) => i.checked)).toEqual([false, true, false]);
  });
  it("arrow keys move selection and skip disabled", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Radio options={opts} defaultValue="a" onChange={fn} />);
    inputs(container)[0].focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
  });
  it("option disabled and group disabled", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Radio options={opts} onChange={fn} />);
    expect(inputs(container).map((i) => i.disabled)).toEqual([false, false, true]);
    await user.click(container.querySelectorAll(".ds-radio__item")[2]);
    expect(fn).not.toHaveBeenCalled();
    const m = mount(() => <Radio options={opts} disabled />);
    expect(inputs(m.container).every((i) => i.disabled)).toBe(true);
  });
  it("error: aria-invalid, describedby, invalid item class, error replaces hint", () => {
    const { container } = mount(() => <Radio options={opts} hint="Hint" error="Bad" />);
    const g = container.querySelector("[role=radiogroup]")!;
    expect(g.getAttribute("aria-invalid")).toBe("true");
    const d = container.querySelector(".ds-field__error")!;
    expect(d.textContent).toBe("Bad");
    expect(container.querySelector(".ds-field__hint")).toBeNull();
    expect(g.getAttribute("aria-describedby")).toBe(d.id);
    expect(container.querySelectorAll(".ds-radio__item--invalid").length).toBe(3);
  });
  it("hint only", () => {
    const { container } = mount(() => <Radio options={opts} hint="Hint" />);
    const g = container.querySelector("[role=radiogroup]")!;
    const d = container.querySelector(".ds-field__hint")!;
    expect(d.textContent).toBe("Hint");
    expect(g.getAttribute("aria-describedby")).toBe(d.id);
    expect(g.hasAttribute("aria-invalid")).toBe(false);
    expect(container.querySelector(".ds-radio__item--invalid")).toBeNull();
  });
  it("required sets aria-required and input required", () => {
    const { container } = mount(() => <Radio options={opts} required />);
    expect(container.querySelector("[role=radiogroup]")!.getAttribute("aria-required")).toBe("true");
    expect(inputs(container).every((i) => i.required)).toBe(true);
  });
  it("orientation, size, class", () => {
    const { container } = mount(() => <Radio options={opts} orientation="horizontal" size="sm" class="zz" />);
    const c = container.querySelector("[role=radiogroup]")!.className;
    for (const k of ["ds-radio--horizontal", "ds-radio--sm", "zz"]) expect(c).toContain(k);
  });
});
