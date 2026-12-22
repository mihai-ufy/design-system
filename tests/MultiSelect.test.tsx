import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { MultiSelect } from "../packages/core/src/components/MultiSelect";

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
  { value: "d", label: "Delta" },
];
const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[role=combobox]")!;
const options = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));
const chips = (c: HTMLElement) => Array.from(c.querySelectorAll(".ds-combobox__chip")).map((x) => x.textContent!);

describe("MultiSelect", () => {
  it("renders chips for default values and multiselectable listbox", async () => {
    useStyles("packages/core/src/components/Combobox.css"); // the input's 64px floor, so a 100px host keeps its padding on both sides
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a", "d"]} placeholder="Pick" />);
    expect(getComputedStyle(input(container)).minWidth).toBe("64px");
    // Only non-blank string class entries count: a number, an object key or a non-string array entry draws nothing.
    for (const [bad, keep] of [[123 as any, null], [{ x: 1 } as any, null], [["ok", 42, ""] as any, "ok"]] as const) {
      const root = mount(() => <MultiSelect label="L" options={opts} class={bad} />).container.firstElementChild!;
      const classes = root.getAttribute("class")!.split(" ");
      expect(classes).not.toContain("123"); expect(classes).not.toContain("42"); expect(classes).not.toContain("x");
      expect(classes).toContain("ds-combobox");
      if (keep) expect(classes).toContain(keep);
    }
    expect(chips(container)).toEqual(["Alpha", "Delta"]);
    expect(input(container).hasAttribute("placeholder")).toBe(false);
    await user.click(input(container)); await settle();
    expect(document.querySelector("[role=listbox]")!.getAttribute("aria-multiselectable")).toBe("true");
    expect(options().map((o) => o.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "true"]);
  });
  it("shows placeholder when empty", () => {
    const { container } = mount(() => <MultiSelect label="L" options={opts} placeholder="Pick" />);
    expect(input(container).placeholder).toBe("Pick");
    expect(chips(container)).toEqual([]);
  });
  it("selecting adds, keeps open, clears the query; reselecting removes", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "bet"); await settle();
    expect(options().length).toBe(1);
    await user.click(options()[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    expect(input(container).value).toBe("");
    expect(input(container).getAttribute("aria-expanded")).toBe("true");
    expect(chips(container)).toEqual(["Beta"]);
    // The un-filtered list re-renders under the same index, but the active option is the picked Beta, not index 0.
    expect(input(container).getAttribute("aria-activedescendant")).toBe(options()[1].id);
    expect(options()[1].hasAttribute("data-active")).toBe(true);
    await user.click(options()[3]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b", "d"]);
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["d"]);
    expect(chips(container)).toEqual(["Delta"]);
    // A non-function onChange is ignored instead of throwing on a pick (last, so its listbox does not pollute options()).
    const bad = mount(() => <MultiSelect label="L" options={opts} onChange={"nope" as any} />);
    await bad.user.click(input(bad.container));
    await bad.user.click(bad.container.querySelectorAll<HTMLElement>("[role=option]")[0]); await bad.settle();
    expect(chips(bad.container)).toEqual(["Alpha"]);
  });
  it("chip remove button removes that value", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a", "b"]} onChange={fn} />);
    const btn = container.querySelector("[aria-label='Remove Alpha']")!;
    expect(btn.getAttribute("type")).toBe("button");
    await user.click(btn); await settle();
    expect(fn).toHaveBeenCalledWith(["b"]);
    expect(chips(container)).toEqual(["Beta"]);
    expect(document.activeElement).toBe(input(container));
  });
  it("Backspace on empty input removes the last chip; not when query present", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a", "b"]} onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "x{Backspace}"); await settle();
    expect(fn).not.toHaveBeenCalled();
    await user.keyboard("{Backspace}"); await settle();
    expect(fn).toHaveBeenCalledWith(["a"]);
    expect(chips(container)).toEqual(["Alpha"]);
    await user.keyboard("{Backspace}"); await settle();
    expect(fn).toHaveBeenCalledWith([]);
    const calls = fn.mock.calls.length;
    await user.keyboard("{Backspace}"); await settle(); // nothing left to remove: harmless
    expect(fn.mock.calls.length).toBe(calls);
  });
  it("keyboard selection with Enter", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} onChange={fn} />);
    await user.click(input(container));
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
  });
  it("is controlled by value", async () => {
    const [v, setV] = createSignal(["a"]);
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} value={v()} onChange={fn} />);
    expect(chips(container)).toEqual(["Alpha"]);
    await user.click(input(container));
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenCalledWith(["a", "b"]);
    expect(chips(container)).toEqual(["Alpha"]); // parent has not accepted the change
    setV(["d"]); await settle();
    expect(chips(container)).toEqual(["Delta"]);
  });
  it("disabled disables input and chip removal", () => {
    const { container } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a"]} disabled />);
    expect(input(container).disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>(".ds-combobox__chip-remove")!.disabled).toBe(true);
  });
  it("does not select disabled options", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MultiSelect label="L" options={opts} onChange={fn} />);
    await user.click(input(container));
    await user.click(options()[2]);
    expect(fn).not.toHaveBeenCalled();
  });
  it("emits one hidden input per selected value when named", () => {
    const { container } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a", "d"]} name="x" />);
    const hs = Array.from(container.querySelectorAll<HTMLInputElement>("input[type=hidden]"));
    expect(hs.map((h) => [h.name, h.value])).toEqual([["x", "a"], ["x", "d"]]);
  });
  it("a value with no option still names its chip, and duplicates collapse to one", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["ghost", "a", "a"]} name="x" onChange={fn} />);
    expect(chips(container)).toEqual(["ghost", "Alpha"]);
    expect(Array.from(container.querySelectorAll<HTMLInputElement>("input[type=hidden]")).map((h) => h.value)).toEqual(["ghost", "a"]);
    await user.click(container.querySelector("[aria-label='Remove ghost']")!); await settle();
    expect(fn).toHaveBeenCalledWith(["a"]);
  });
});

describe("MultiSelect degenerate values", () => {
  it.each([
    ["a bare string", "ab" as unknown as string[], []],
    ["non-strings, blanks and duplicates", [null, 42, "", "a", "a", "b"] as unknown as string[], ["Alpha", "Beta"]],
    ["not an array", { 0: "a" } as unknown as string[], []],
  ])("defaultValue as %s keeps only usable values once", (_name, bad, expected) => {
    const { container } = mount(() => <MultiSelect label="L" options={opts} defaultValue={bad} />);
    expect(chips(container)).toEqual(expected);
  });
});
