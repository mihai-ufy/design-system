import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Select } from "../src/components/Select";

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const trigger = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-select__trigger")!;
const options = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));

describe("Select", () => {
  it("renders trigger, label, placeholder and size class", () => {
    const { container } = mount(() => <Select options={opts} label="Letter" />);
    expect(container.querySelector(".ds-select")!.classList.contains("ds-select--md")).toBe(true);
    expect(container.querySelector(".ds-select__label")!.textContent).toBe("Letter");
    expect(trigger(container).textContent).toContain("Select...");
    expect(trigger(container).getAttribute("aria-haspopup")).toBe("listbox");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("custom placeholder and sizes", () => {
    const a = mount(() => <Select options={opts} placeholder="Choose" size="sm" />);
    expect(a.container.textContent).toContain("Choose");
    expect(a.container.querySelector(".ds-select--sm")).toBeTruthy();
    const b = mount(() => <Select options={opts} size="lg" />);
    expect(b.container.querySelector(".ds-select--lg")).toBeTruthy();
  });
  it("shows the default value label", () => {
    const { container } = mount(() => <Select options={opts} defaultValue="b" />);
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Beta");
  });
  it("opens on click, lists options with disabled state", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} />);
    await user.click(trigger(container)); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector("[role=listbox]")).toBeTruthy();
    expect(options().map((o) => o.textContent!)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(options()[2].getAttribute("aria-disabled")).toBe("true");
  });
  it("selecting fires onChange with value, closes and updates display", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    await user.click(trigger(container)); await settle();
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Beta");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("does not select disabled options", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    await user.click(trigger(container)); await settle();
    await user.click(options()[2]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("keyboard: Enter opens, arrows + Enter select, Escape closes", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    trigger(container).focus();
    await user.keyboard("{Enter}"); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}"); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(fn).toHaveBeenCalled();
  });
  it("marks the selected option with aria-selected", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} defaultValue="a" />);
    await user.click(trigger(container)); await settle();
    expect(options()[0].getAttribute("aria-selected")).toBe("true");
    expect(options()[1].getAttribute("aria-selected")).not.toBe("true");
  });
  it("is controlled by value", async () => {
    const [v, setV] = createSignal("a");
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} value={v()} onChange={fn} />);
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Alpha");
    setV("b"); await settle();
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Beta");
    await user.click(trigger(container)); await settle();
    await user.click(options()[0]); await settle();
    expect(fn).toHaveBeenCalledWith("a");
  });
  it("disabled trigger cannot open", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} disabled />);
    expect(trigger(container).hasAttribute("disabled") || trigger(container).getAttribute("aria-disabled") === "true" || trigger(container).hasAttribute("data-disabled")).toBe(true);
    await user.click(trigger(container)); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("renders description and error with invalid state", () => {
    const { container } = mount(() => <Select options={opts} description="Pick one" error="Required" />);
    expect(container.querySelector(".ds-select__hint")!.textContent).toBe("Pick one");
    expect(container.querySelector(".ds-select__error")!.textContent).toBe("Required");
    expect(trigger(container).hasAttribute("data-invalid")).toBe(true);
    expect(container.querySelector(".ds-select")!.hasAttribute("data-invalid")).toBe(true);
    expect(trigger(container).getAttribute("aria-describedby")).toContain(container.querySelector(".ds-select__error")!.id);
  });
  it("no error element and valid state without error", () => {
    const { container } = mount(() => <Select options={opts} />);
    expect(container.querySelector(".ds-select__error")).toBeNull();
    expect(container.querySelector(".ds-select__hint")).toBeNull();
    expect(container.querySelector(".ds-select__label")).toBeNull();
    expect(trigger(container).hasAttribute("data-invalid")).toBe(false);
  });
  it("renders a hidden native select with name and value", () => {
    const { container } = mount(() => <Select options={opts} name="letter" defaultValue="b" />);
    const s = container.querySelector<HTMLSelectElement>("select")!;
    expect(s.name).toBe("letter");
    expect(s.value).toBe("b");
  });
  it("class goes on the root", () => {
    const { container } = mount(() => <Select class="mine" label="Plan" options={[{ value: "a", label: "A" }]} />);
    expect(container.querySelector(".ds-select")!.classList.contains("mine")).toBe(true);
  });
});
