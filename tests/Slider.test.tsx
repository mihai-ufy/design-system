import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Slider, type SliderProps } from "../packages/core/src/components/Slider";

const input = (c: HTMLElement) => c.querySelector("input")!;
const change = (el: HTMLInputElement, v: string) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
const ID = expect.stringMatching(/\S/);

/** What a slider shows: every attribute of the input, its value, the label and the readout (`for` checked against the input's id). */
const look = (c: HTMLElement) => {
  const i = input(c), l = c.querySelector("label")!, o = c.querySelector("output");
  return {
    root: c.querySelector(".ds-slider")!.className,
    attrs: Object.fromEntries([...i.attributes].map((a) => [a.name, a.value])),
    value: i.value,
    label: [l.htmlFor === i.id, l.className, l.textContent],
    output: o && [o.htmlFor.value === i.id, o.className, o.textContent],
  };
};
const attrs = { id: ID, type: "range", class: "ds-slider__input", style: "--ds-slider-pct: 0%;", min: "0", max: "100", step: "1" };
const base = { root: "ds-slider", attrs, value: "0", label: [true, "ds-field__label", "L"], output: null as unknown[] | null };

describe("Slider", () => {
  it.each<[string, Omit<SliderProps, "label">, Partial<typeof base>, boolean]>([
    ["defaults: 0 to 100 by 1, value at min, no readout or aria-valuetext", {}, {}, true],
    ["min, max, step and defaultValue; the fill is the value's share of the range", { min: 10, max: 50, step: 5, defaultValue: 30 }, { attrs: { ...attrs, min: "10", max: "50", step: "5", style: "--ds-slider-pct: 50%;" }, value: "30" }, true],
    ["value defaults to min", { min: 10, max: 50 }, { attrs: { ...attrs, min: "10", max: "50" }, value: "10" }, true],
    ["min equal to max: the fill is 0%, not NaN", { min: 5, max: 5 }, { attrs: { ...attrs, min: "5", max: "5" }, value: "5" }, true],
    ["defaultValue off the step grid snaps to it: the input, fill and readout all read 123000", { min: 0, max: 1000000, step: 1000, defaultValue: 123456 }, { attrs: { ...attrs, max: "1000000", step: "1000", style: "--ds-slider-pct: 12.3%;" }, value: "123000" }, true],
    ["a controlled value above max clamps to max", { value: 140 }, { attrs: { ...attrs, style: "--ds-slider-pct: 100%;" }, value: "100" }, true],
    ["a style object is kept alongside --ds-slider-pct", { style: { width: "50px" } }, { attrs: { ...attrs, style: "width: 50px; --ds-slider-pct: 0%;" } }, true],
    ["showValue: an output tied to the input shows the value", { showValue: true, defaultValue: 5 }, { attrs: { ...attrs, style: "--ds-slider-pct: 5%;" }, value: "5", output: [true, "ds-slider__value", "5"] }, true],
    ["format drives the readout and aria-valuetext", { showValue: true, defaultValue: 30, format: (n) => `${n}%` }, { attrs: { ...attrs, style: "--ds-slider-pct: 30%;", "aria-valuetext": "30%" }, value: "30", output: [true, "ds-slider__value", "30%"] }, true],
    ["disabled: out of the Tab order", { disabled: true }, { attrs: { ...attrs, disabled: "" } }, false],
    ["id goes to the input (label points at it), class to the root, other attributes to the input", { id: "mine", class: "zz", name: "vol", disabled: true }, { root: "ds-slider zz", attrs: { ...attrs, id: "mine", name: "vol", disabled: "" } }, false],
    [
      "component props don't leak to the DOM",
      { showValue: true, format: (n) => `${n}`, value: 3, defaultValue: 4, min: 0, max: 9, step: 1, onChange: () => {} },
      { attrs: { ...attrs, max: "9", style: "--ds-slider-pct: 33.33333333333333%;", "aria-valuetext": "3" }, value: "3", output: [true, "ds-slider__value", "3"] },
      true,
    ],
  ])("%s", async (_, props, want, tabbable) => {
    const { container, user } = mount(() => <Slider label="L" {...props} />);
    expect(look(container)).toEqual({ ...base, ...want });
    await user.tab();
    expect(document.activeElement).toBe(tabbable ? input(container) : document.body);
  });

  it.each([["with", vi.fn()], ["without", undefined]])("uncontrolled: an input event moves the value, readout and fill, %s onChange", async (_, fn) => {
    const { container } = mount(() => <Slider label="v" showValue onChange={fn} />);
    change(input(container), "42"); await settle();
    // A native change event (on release) is not a second report.
    input(container).dispatchEvent(new Event("change", { bubbles: true })); await settle();
    expect(fn?.mock.calls).toEqual(fn && [[42]]);
    expect(container.querySelector("output")!.textContent).toBe("42");
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("42%");
  });

  it.each([["with", vi.fn()], ["without", undefined]])("controlled: an input event only reports the number, the value follows the prop, %s onChange", async (_, fn) => {
    const [v, setV] = createSignal(20);
    const { container } = mount(() => <Slider label="v" showValue value={v()} onChange={fn} />);
    expect(input(container).value).toBe("20");
    change(input(container), "55"); await settle();
    expect(fn?.mock.calls).toEqual(fn && [[55]]);
    expect(container.querySelector("output")!.textContent).toBe("20");
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("20%");
    setV(70); await settle();
    expect(input(container).value).toBe("70");
    expect(container.querySelector("output")!.textContent).toBe("70");
    expect(input(container).style.getPropertyValue("--ds-slider-pct")).toBe("70%");
  });
});


describe("Slider range (tuple value)", () => {
  const inputs = (c: HTMLElement) => [...c.querySelectorAll("input.ds-slider__input")];
  const thumbs = (c: HTMLElement) => ({
    min: inputs(c)[0], max: inputs(c)[1],
    track: c.querySelector(".ds-slider__track")!, output: c.querySelector("output"),
  });
  it("a tuple defaultValue draws two thumbs on one track, low first, with a lo–hi readout", async () => {
    const { container, user } = mount(() => <Slider label="Price" showValue defaultValue={[20, 80] as const} />);
    const { min, max, track, output } = thumbs(container);
    expect(container.querySelector(".ds-slider")!.className).toBe("ds-slider ds-slider--range");
    expect([min.value, max.value]).toEqual(["20", "80"]);
    expect([min.dataset.thumb, max.dataset.thumb]).toEqual(["min", "max"]);
    expect([min.getAttribute("aria-label"), max.getAttribute("aria-label")]).toEqual(["Price minimum", "Price maximum"]);
    expect(min.id).not.toBe(""); expect(max.id).toBe(`${min.id}-max`);
    expect(container.querySelector("label")!.htmlFor).toBe(min.id);
    expect(output!.textContent).toBe("20 – 80");
    expect(output!.htmlFor.value).toBe(min.id);
    expect(track.style.getPropertyValue("--ds-slider-from")).toBe("20%");
    expect(track.style.getPropertyValue("--ds-slider-to")).toBe("80%");
    await user.tab(); expect(document.activeElement).toBe(min);
    await user.tab(); expect(document.activeElement).toBe(max);
  });

  it("uncontrolled: moving a thumb reports the new tuple, updates both readouts and the track", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Slider label="Price" showValue defaultValue={[20, 80] as const} onChange={fn} />);
    change(thumbs(container).min, "35"); await settle();
    expect(fn.mock.calls).toEqual([[[35, 80]]]);
    expect(inputs(container).map((i) => i.value)).toEqual(["35", "80"]);
    expect(container.querySelector("output")!.textContent).toBe("35 – 80");
    expect(thumbs(container).track.style.getPropertyValue("--ds-slider-from")).toBe("35%");
    change(thumbs(container).max, "60"); await settle();
    expect(fn.mock.calls).toEqual([[[35, 80]], [[35, 60]]]);
    expect(thumbs(container).track.style.getPropertyValue("--ds-slider-to")).toBe("60%");
  });

  it("controlled: a thumb input only reports the tuple; the thumbs follow the prop", async () => {
    const fn = vi.fn();
    const [v, setV] = createSignal<readonly [number, number]>([20, 80]);
    const { container } = mount(() => <Slider label="Price" showValue value={v()} onChange={fn} />);
    change(thumbs(container).max, "90"); await settle();
    expect(fn.mock.calls).toEqual([[[20, 90]]]);
    // The readout and track keep the controlled value; the DOM input value is only re-bound when the prop changes.
    expect(container.querySelector("output")!.textContent).toBe("20 – 80");
    expect(thumbs(container).track.style.getPropertyValue("--ds-slider-to")).toBe("80%");
    setV([10, 90]); await settle();
    expect(inputs(container).map((i) => i.value)).toEqual(["10", "90"]);
  });

  it("thumbs never cross: the low thumb stops at the high one and vice versa, equal allowed", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Slider label="Price" defaultValue={[20, 80] as const} onChange={fn} />);
    change(thumbs(container).min, "95"); await settle();
    expect(fn.mock.calls.at(-1)).toEqual([[80, 80]]);
    expect(inputs(container).map((i) => i.value)).toEqual(["80", "80"]);
    change(thumbs(container).max, "5"); await settle();
    expect(fn.mock.calls.at(-1)).toEqual([[80, 80]]);
  });

  it("off-grid and inverted tuples snap and sort; a malformed tuple reads as the full range", () => {
    const { container } = mount(() => <Slider label="P" min={0} max={100} step={5} defaultValue={[78, 22] as const} />);
    expect(inputs(container).map((i) => i.value)).toEqual(["20", "80"]);
    const bad = mount(() => <Slider label="P" defaultValue={[NaN, 80] as unknown as readonly [number, number]} />);
    expect(inputs(bad.container).map((i) => i.value)).toEqual(["0", "100"]);
    const short = mount(() => <Slider label="P" defaultValue={[20] as unknown as readonly [number, number]} />);
    expect(inputs(short.container).map((i) => i.value)).toEqual(["0", "100"]);
  });

  it("format drives the readout and each thumb's aria-valuetext; disabled disables both thumbs", () => {
    const { container } = mount(() => <Slider label="P" showValue format={(n) => `${n}%`} defaultValue={[20, 80] as const} disabled />);
    expect(container.querySelector("output")!.textContent).toBe("20% – 80%");
    expect(inputs(container).map((i) => i.getAttribute("aria-valuetext"))).toEqual(["20%", "80%"]);
    expect(inputs(container).every((i) => i.disabled)).toBe(true);
  });

  it("a non-function onChange does not throw when a thumb moves", async () => {
    const { container } = mount(() => <Slider label="P" defaultValue={[20, 80] as const} onChange={"nope" as unknown as never} />);
    change(thumbs(container).min, "30"); await settle();
    expect(inputs(container).map((i) => i.value)).toEqual(["30", "80"]);
  });
});

describe("Slider layout", () => {
  it("long label and readout break inside the head, and the input is a control-height hit strip", () => {
    useStyles("packages/core/src/components/Slider.css");
    const { container } = mount(() => <Slider label="Supercalifragilisticexpialidociousness" showValue defaultValue={123456} format={(n) => `${n} units`} />);
    const head = container.querySelector(".ds-slider__head")!;
    expect(getComputedStyle(head).gap).toBe("8px"); // --ds-space-2
    expect(getComputedStyle(head).minWidth).toBe("0px");
    for (const el of [head.querySelector("label")!, head.querySelector("output")!]) {
      expect(getComputedStyle(el).overflowWrap).toBe("anywhere");
      expect(getComputedStyle(el).minWidth).toBe("0px");
    }
    expect(getComputedStyle(input(container)).height).toBe("32px"); // --ds-control-height-sm, not a 16px strip
  });
});
