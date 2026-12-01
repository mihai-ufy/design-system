import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Slider } from "../src/components/Slider";

const input = (c: HTMLElement) => c.querySelector("input")!;
const change = (el: HTMLInputElement, v: string) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };

describe("Slider", () => {
  it("renders range input with defaults and label association", () => {
    const { container } = mount(() => <Slider label="Volume" />);
    const i = input(container);
    expect(i.type).toBe("range");
    expect(i.min).toBe("0");
    expect(i.max).toBe("100");
    expect(i.step).toBe("1");
    expect(i.value).toBe("0");
    const l = container.querySelector("label")!;
    expect(l.textContent).toBe("Volume");
    expect(l.htmlFor).toBe(i.id);
    expect(i.id).toBeTruthy();
    expect(i.hasAttribute("aria-valuetext")).toBe(false);
    expect(container.querySelector("output")).toBeNull();
    expect(container.querySelector(".ds-slider")!.className.trim()).toBe("ds-slider");
  });
  it("does not leak component props to the DOM", () => {
    const { container } = mount(() => <Slider label="L" showValue format={(n) => `${n}`} value={3} defaultValue={4} min={0} max={9} step={1} onChange={() => {}} />);
    const i = input(container);
    for (const a of ["label", "showvalue", "format", "defaultvalue", "onchange"]) expect(i.hasAttribute(a)).toBe(false);
    expect(i.getAttribute("class")).toBe("ds-slider__input");
  });
  it("custom id and class, passthrough attrs", () => {
    const { container } = mount(() => <Slider label="v" id="mine" class="zz" name="vol" disabled />);
    expect(input(container).id).toBe("mine");
    expect(container.querySelector("label")!.htmlFor).toBe("mine");
    expect(container.querySelector(".ds-slider")!.className).toContain("zz");
    expect(input(container).name).toBe("vol");
    expect(input(container).disabled).toBe(true);
  });
  it("min/max/step and defaultValue", () => {
    const { container } = mount(() => <Slider label="v" min={10} max={50} step={5} defaultValue={30} />);
    const i = input(container);
    expect([i.min, i.max, i.step, i.value]).toEqual(["10", "50", "5", "30"]);
  });
  it("defaults value to min", () => {
    const { container } = mount(() => <Slider label="v" min={10} max={50} />);
    expect(input(container).value).toBe("10");
  });
  it("sets --ds-slider-pct", () => {
    const { container } = mount(() => <Slider label="v" min={10} max={50} defaultValue={30} />);
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("50%");
  });
  it("uncontrolled input fires onChange with number and updates output", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Slider label="v" showValue onChange={fn} />);
    change(input(container), "42"); await settle();
    expect(fn).toHaveBeenCalledWith(42);
    expect(container.querySelector("output")!.textContent).toBe("42");
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("42%");
  });
  it("controlled value follows prop", async () => {
    const [v, setV] = createSignal(20);
    const { container } = mount(() => <Slider label="v" showValue value={v()} />);
    expect(input(container).value).toBe("20");
    setV(70); await settle();
    expect(input(container).value).toBe("70");
    expect(container.querySelector("output")!.textContent).toBe("70");
  });
  it("output is tied to input", () => {
    const { container } = mount(() => <Slider label="v" showValue defaultValue={5} />);
    const o = container.querySelector("output")!;
    expect(o.htmlFor.contains(input(container).id)).toBe(true);
    expect(o.className).toContain("ds-slider__value");
  });
  it("format drives display and aria-valuetext", () => {
    const { container } = mount(() => <Slider label="v" showValue defaultValue={30} format={(n) => `${n}%`} />);
    expect(container.querySelector("output")!.textContent).toBe("30%");
    expect(input(container).getAttribute("aria-valuetext")).toBe("30%");
  });
  it("keyboard arrows/Home/End are native (document limitation); focusable", async () => {
    const { container, user } = mount(() => <Slider label="v" />);
    await user.tab();
    expect(document.activeElement).toBe(input(container));
  });
  it("disabled slider not focusable", async () => {
    const { container, user } = mount(() => <Slider label="v" disabled />);
    await user.tab();
    expect(document.activeElement).not.toBe(input(container));
  });
  it("keeps a consumer style alongside --ds-slider-pct", () => {
    const { container } = mount(() => <Slider label="L" style={{ width: "50px" }} />);
    expect(input(container).style.width).toBe("50px");
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("0%");
  });
  it("min equal to max does not produce NaN", () => {
    const { container } = mount(() => <Slider label="L" min={5} max={5} />);
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("0%");
  });
});
