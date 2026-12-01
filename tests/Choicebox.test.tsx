import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Choicebox } from "../src/components/Choicebox";

const opts = [
  { value: "a", label: "Alpha", description: "first" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input"));
const items = (c: HTMLElement) => Array.from(c.querySelectorAll(".ds-choicebox__item"));

describe("Choicebox", () => {
  it("single: radiogroup of radios with titles/descriptions", () => {
    const { container } = mount(() => <Choicebox options={opts} />);
    expect(container.querySelector("[role=radiogroup]")).not.toBeNull();
    expect(inputs(container).every((i) => i.type === "radio")).toBe(true);
    expect(container.querySelectorAll(".ds-choicebox__title")[0].textContent).toBe("Alpha");
    expect(container.querySelectorAll(".ds-choicebox__description").length).toBe(1);
    expect(container.querySelector(".ds-choicebox__mark--square")).toBeNull();
    expect(container.querySelector("[role=radiogroup]")!.hasAttribute("aria-labelledby")).toBe(false);
  });
  it("multiple: group of checkboxes with square marks", () => {
    const { container } = mount(() => <Choicebox options={opts} multiple />);
    expect(container.querySelector("[role=group]")).not.toBeNull();
    expect(inputs(container).every((i) => i.type === "checkbox")).toBe(true);
    expect(container.querySelectorAll(".ds-choicebox__mark--square").length).toBe(3);
    expect(container.querySelector(".ds-choicebox__mark")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("label names group", () => {
    const { container } = mount(() => <Choicebox options={opts} label="Plan" />);
    const l = container.querySelector(".ds-field__label")!;
    expect(l.textContent).toBe("Plan");
    expect(container.querySelector("[role=radiogroup]")!.getAttribute("aria-labelledby")).toBe(l.id);
  });
  it("name shared / custom", () => {
    const { container } = mount(() => <Choicebox options={opts} name="nm" />);
    expect(inputs(container).every((i) => i.name === "nm")).toBe(true);
    const m = mount(() => <Choicebox options={opts} />);
    expect(inputs(m.container)[0].name).toMatch(/^ds-choicebox-/);
  });
  it("single select replaces value; onChange gets array", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} onChange={fn} />);
    await user.click(items(container)[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a"]);
    await user.click(items(container)[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    expect(inputs(container).map((i) => i.checked)).toEqual([false, true, false]);
  });
  it("multiple toggles values on and off", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} multiple onChange={fn} />);
    await user.click(items(container)[0]); await settle();
    await user.click(items(container)[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a", "b"]);
    await user.click(items(container)[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    expect(inputs(container).map((i) => i.checked)).toEqual([false, true, false]);
  });
  it("defaultValue", () => {
    const { container } = mount(() => <Choicebox options={opts} multiple defaultValue={["a", "b"]} />);
    expect(inputs(container).map((i) => i.checked)).toEqual([true, true, false]);
  });
  it("controlled value", async () => {
    const [v, setV] = createSignal(["a"]);
    const { container } = mount(() => <Choicebox options={opts} value={v()} />);
    expect(inputs(container)[0].checked).toBe(true);
    setV(["b"]); await settle();
    expect(inputs(container).map((i) => i.checked)).toEqual([false, true, false]);
  });
  it("disabled option and disabled group", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} onChange={fn} />);
    expect(inputs(container).map((i) => i.disabled)).toEqual([false, false, true]);
    await user.click(items(container)[2]);
    expect(fn).not.toHaveBeenCalled();
    const m = mount(() => <Choicebox options={opts} disabled />);
    expect(inputs(m.container).every((i) => i.disabled)).toBe(true);
  });
  it("keyboard: space toggles checkbox; arrows move radios", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} multiple onChange={fn} />);
    await user.tab(); await user.keyboard(" "); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a"]);
    const f = vi.fn();
    const m = mount(() => <Choicebox options={opts} defaultValue={["a"]} onChange={f} />);
    m.container.querySelectorAll("input")[0].focus();
    await m.user.keyboard("{ArrowDown}"); await settle();
    expect(f).toHaveBeenLastCalledWith(["b"]);
  });
  it("custom class", () => {
    const { container } = mount(() => <Choicebox options={opts} class="zz" />);
    expect(container.querySelector(".ds-choicebox")!.className).toContain("zz");
  });
});
