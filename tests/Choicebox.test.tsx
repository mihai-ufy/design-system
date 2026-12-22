import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Choicebox } from "../packages/core/src/components/Choicebox";

const opts = [
  { value: "a", label: "Alpha", description: "first" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input"));
const items = (c: HTMLElement) => Array.from(c.querySelectorAll(".ds-choicebox__item"));
const checked = (c: HTMLElement) => inputs(c).map((i) => i.checked);

describe("Choicebox", () => {
  it.each([
    { mode: "single: unlabelled radiogroup of radios, generated name", props: {}, role: "radiogroup", type: "radio", checks: 0, checked: [false, false, false], disabled: [false, false, true], cls: "ds-choicebox", titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"] },
    {
      mode: "multiple: labelled group of checkboxes with square marks, custom name, defaultValue, disabled group, class",
      props: { multiple: true, label: "Plan", name: "nm", defaultValue: ["a", "b"], disabled: true, class: "zz" },
      role: "group", type: "checkbox", checks: 3, checked: [true, true, false], disabled: [true, true, true], cls: "ds-choicebox zz",
      titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"],
    },
    // Degenerate scalars: truthy strings are not booleans, a blank name/label/class draws nothing.
    {
      mode: "degenerate scalars: \"false\" strings, blank name and label, numeric class",
      props: { multiple: "false", disabled: "false", name: "  ", label: "   ", class: 123 },
      role: "radiogroup", type: "radio", checks: 0, checked: [false, false, false], disabled: [false, false, true], cls: "ds-choicebox",
      titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"],
    },
    // Degenerate options: null, blank-labelled, duplicate and blank-valued entries drop; a numeric value coerces;
    // a truthy-string disabled and a blank description do not count.
    {
      mode: "degenerate options: unusable and duplicate entries drop, numeric value coerces",
      props: {},
      options: [null, { value: "a", label: " " }, { value: "a", label: "Alpha", description: "   " }, { value: "a", label: "Duplicate" }, { value: "", label: "Empty" }, { value: 2, label: "Two" }, { value: "b", label: "Beta", disabled: "false" }],
      role: "radiogroup", type: "radio", checks: 0, checked: [false, false, false], disabled: [false, false, false], cls: "ds-choicebox",
      titles: ["Alpha", "Two", "Beta"], descriptions: [], values: ["a", "2", "b"],
    },
    // Single-select holds at most one: the first usable value wins, not the last one the DOM would keep.
    { mode: "single: defaultValue with two values keeps the first", props: { defaultValue: ["b", "a"] }, role: "radiogroup", type: "radio", checks: 0, checked: [false, true, false], disabled: [false, false, true], cls: "ds-choicebox", titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"] },
    // Degenerate selections: a non-array reads as none (a bare string must not check by substring), unknown and
    // duplicate values drop out.
    { mode: "multiple: numeric value reads as no selection", props: { multiple: true, value: 42 }, role: "group", type: "checkbox", checks: 3, checked: [false, false, false], disabled: [false, false, true], cls: "ds-choicebox", titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"] },
    { mode: "multiple: bare-string value reads as no selection", props: { multiple: true, value: "ab" }, role: "group", type: "checkbox", checks: 3, checked: [false, false, false], disabled: [false, false, true], cls: "ds-choicebox", titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"] },
    { mode: "multiple: unknown and duplicate values drop out", props: { multiple: true, value: ["zzz", "a", "a"] }, role: "group", type: "checkbox", checks: 3, checked: [true, false, false], disabled: [false, false, true], cls: "ds-choicebox", titles: ["Alpha", "Beta", "Gamma"], descriptions: ["first"], values: ["a", "b", "c"] },
    { mode: "empty options draw nothing", props: { label: "Plan" }, options: [], empty: true },
  ])("$mode", ({ props, options, role, type, checks, checked: on, disabled, cls, titles, descriptions, values, empty }) => {
    useStyles("packages/core/src/components/Choicebox.css");
    const { container } = mount(() => <Choicebox options={options ?? opts} {...props} />);
    if (empty) {
      expect(container.querySelector(".ds-choicebox")).toBeNull();
      return;
    }
    const root = container.querySelector<HTMLElement>(".ds-choicebox")!;
    // A long unbreakable word breaks inside the card (root) instead of pushing the mark out:
    // overflow-wrap is inherited, and the body/item must be allowed to shrink below the word.
    expect(getComputedStyle(root).overflowWrap).toBe("break-word");
    expect(getComputedStyle(root).boxSizing).toBe("border-box");
    expect(getComputedStyle(container.querySelector(".ds-choicebox__body")!).minWidth).toBe("0px");
    expect(getComputedStyle(container.querySelector(".ds-choicebox__item")!).minWidth).toBe("0px");
    expect(getComputedStyle(container.querySelector(".ds-choicebox__item")!).boxSizing).toBe("border-box");
    expect(root.getAttribute("role")).toBe(role);
    expect(root.className).toBe(cls);
    expect(inputs(container).every((i) => i.type === type)).toBe(true);
    expect(inputs(container).map((i) => i.value)).toEqual(values);
    expect([...container.querySelectorAll(".ds-choicebox__title")].map((t) => t.textContent)).toEqual(titles);
    expect([...container.querySelectorAll(".ds-choicebox__description")].map((d) => d.textContent)).toEqual(descriptions);
    const marks = [...container.querySelectorAll(".ds-choicebox__mark")];
    expect(marks.map((m) => m.getAttribute("aria-hidden"))).toEqual(titles.map(() => "true"));
    expect(container.querySelectorAll(".ds-choicebox__mark--square").length).toBe(checks);
    expect(marks.filter((m) => m.querySelector("svg.ds-choicebox__check")).length).toBe(checks);
    expect(checked(container)).toEqual(on);
    expect(inputs(container).map((i) => i.disabled)).toEqual(disabled);
    const name = inputs(container)[0].name;
    expect(inputs(container).every((i) => i.name === name)).toBe(true);
    const l = container.querySelector(".ds-field__label");
    const labelText = typeof props.label === "string" && props.label.trim() ? props.label : undefined;
    if (labelText) {
      expect(name).toBe(typeof props.name === "string" && props.name.trim() ? props.name.trim() : name);
      expect(l!.textContent).toBe(labelText);
      expect(l!.id).toBeTruthy();
      expect(root.getAttribute("aria-labelledby")).toBe(l!.id);
    } else {
      expect(name).toMatch(/^ds-choicebox-./);
      expect(l).toBeNull();
      expect(root.hasAttribute("aria-labelledby")).toBe(false);
    }
  });
  it("single: a press or an arrow key picks one card; the picked card or a disabled one changes nothing", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} defaultValue={["a"]} onChange={fn} />);
    expect(checked(container)).toEqual([true, false, false]);
    await user.click(items(container)[0]); await settle();
    expect(fn).not.toHaveBeenCalled();
    inputs(container)[0].focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    await user.click(items(container)[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a"]);
    await user.click(items(container)[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    expect(checked(container)).toEqual([false, true, false]);
    await user.click(items(container)[1]); await settle();
    await user.click(items(container)[2]); await settle();
    expect(fn.mock.calls.map((c) => c[0])).toEqual([["b"], ["a"], ["b"]]);
    expect(checked(container)).toEqual([false, true, false]);
    // A non-function onChange is ignored, not thrown on a press.
    const bad = mount(() => <Choicebox options={opts} onChange={"nope" as never} />);
    await bad.user.click(items(bad.container)[1]); await settle();
    expect(checked(bad.container)).toEqual([false, true, false]);
  });
  it("multiple: Space and presses toggle values on and off; a disabled card changes nothing", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Choicebox options={opts} multiple onChange={fn} />);
    await user.tab(); await user.keyboard(" "); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a"]);
    await user.keyboard(" "); await settle();
    expect(fn).toHaveBeenLastCalledWith([]);
    await user.click(items(container)[0]); await settle();
    await user.click(items(container)[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a", "b"]);
    await user.click(items(container)[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    await user.click(items(container)[2]); await settle();
    expect(fn).toHaveBeenCalledTimes(5);
    expect(checked(container)).toEqual([false, true, false]);
  });
  it("controlled: follows value; a press reports the new selection, built from value", async () => {
    const fn = vi.fn();
    const [v, setV] = createSignal(["a"]);
    const { container, user } = mount(() => <Choicebox options={opts} multiple value={v()} onChange={(x) => { fn(x); setV(x); }} />);
    expect(checked(container)).toEqual([true, false, false]);
    setV(["b"]); await settle();
    expect(checked(container)).toEqual([false, true, false]);
    await user.click(items(container)[0]); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith(["b", "a"]);
    expect(checked(container)).toEqual([true, true, false]);
  });
});
