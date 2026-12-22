import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { MultiSelect } from "../src/components/MultiSelect";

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
    const { container, user, settle } = mount(() => <MultiSelect label="L" options={opts} defaultValue={["a", "d"]} placeholder="Pick" />);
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
    await user.click(options()[3]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b", "d"]);
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["d"]);
    expect(chips(container)).toEqual(["Delta"]);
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
  });
  it("Backspace with no selection is harmless", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MultiSelect label="L" options={opts} onChange={fn} />);
    await user.click(input(container));
    await user.keyboard("{Backspace}");
    expect(fn).not.toHaveBeenCalled();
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
