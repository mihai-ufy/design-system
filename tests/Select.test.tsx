import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, painted } from "./helpers";
import { Select } from "../src/components/Select";
import { Modal } from "../src/components/Modal";
import { Popover } from "../src/components/Popover";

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

  it("wires label, value and listbox ids; shows the check on the selected option only", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} label="Letter" defaultValue="b" />);
    const t = trigger(container);
    const label = container.querySelector(".ds-select__label")!, value = container.querySelector(".ds-select__value")!;
    expect(t.getAttribute("aria-labelledby")).toBe(`${label.id} ${value.id}`);
    expect(value.hasAttribute("data-placeholder-shown")).toBe(false);
    expect(t.hasAttribute("aria-controls")).toBe(false);
    await user.click(t); await settle();
    const list = document.querySelector("[role=listbox]")!;
    expect(t.getAttribute("aria-controls")).toBe(list.id);
    expect(list.getAttribute("aria-labelledby")).toBe(label.id);
    expect(t.hasAttribute("data-expanded")).toBe(true);
    expect(options()[1].hasAttribute("data-selected")).toBe(true);
    expect(options().map((o) => !!o.querySelector(".ds-select__check"))).toEqual([false, true, false]);
    // Opening focuses and highlights the selected option.
    expect(document.activeElement).toBe(options()[1]);
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
  });
  it("shows the placeholder attribute when nothing is selected", () => {
    const { container } = mount(() => <Select options={opts} />);
    expect(container.querySelector(".ds-select__value")!.hasAttribute("data-placeholder-shown")).toBe(true);
  });
  it("keyboard: arrows skip disabled options and stop at the ends, Home/End, ArrowUp opens on the last", async () => {
    const opts2 = [{ value: "x", label: "X", disabled: true }, ...opts, { value: "d", label: "Delta" }];
    const { container, user, settle } = mount(() => <Select options={opts2} />);
    const hl = () => options().findIndex((o) => o.hasAttribute("data-highlighted"));
    trigger(container).focus();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(4);
    expect(document.activeElement).toBe(options()[4]);
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(2); // Gamma (3) is disabled
    await user.keyboard("{Home}"); await settle();
    expect(hl()).toBe(1); // X (0) is disabled
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(1);
    await user.keyboard("{PageDown}"); await settle();
    expect(hl()).toBe(4);
    await user.keyboard("{PageUp}"); await settle();
    expect(hl()).toBe(1);
    await user.keyboard("{End}{ArrowDown}"); await settle();
    expect(hl()).toBe(4);
    expect(document.activeElement).toBe(options()[4]);
  });
  it("keyboard: Space opens and selects; focus goes back to the trigger", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    trigger(container).focus();
    await user.keyboard(" "); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(options()[0]);
    await user.keyboard("{ArrowDown} "); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger(container));
  });
  it("Escape closes without selecting and returns focus to the trigger", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    await user.click(trigger(container)); await settle();
    await user.keyboard("{ArrowDown}{Escape}"); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.activeElement).toBe(trigger(container));
    expect(fn).not.toHaveBeenCalled();
  });
  it("Tab closes without selecting and leaves focus on the trigger", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Select options={opts} onChange={fn} /><button>next</button></>);
    await user.click(trigger(container)); await settle();
    await user.keyboard("{ArrowDown}"); await settle();
    await user.tab(); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.activeElement).toBe(trigger(container));
    expect(fn).not.toHaveBeenCalled();
  });
  it("a press outside closes", async () => {
    const { container, user, settle } = mount(() => <><Select options={opts} /><p>outside</p></>);
    await user.click(trigger(container)); await settle();
    await user.click(container.querySelector("p")!); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("clicking the trigger again closes", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} />);
    await user.click(trigger(container)); await settle();
    await user.click(trigger(container)); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("hovering highlights an enabled option", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} />);
    await user.click(trigger(container)); await settle();
    await user.hover(options()[1]); await settle();
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
    expect(document.activeElement).toBe(options()[1]);
    await user.hover(options()[2]); await settle();
    expect(options()[2].hasAttribute("data-highlighted")).toBe(false);
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
  });
  it("picking the selected option again clears the value", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} defaultValue="a" onChange={fn} />);
    await user.click(trigger(container)); await settle();
    await user.click(options()[0]); await settle();
    expect(fn).toHaveBeenCalledWith(null);
    expect(container.querySelector(".ds-select__value")!.hasAttribute("data-placeholder-shown")).toBe(true);
  });
  const fruits = [{ value: "ap", label: "Apple" }, { value: "ba", label: "Banana" }, { value: "bl", label: "Blueberry" }, { value: "bo", label: "Boysenberry", disabled: true }, { value: "ch", label: "Cherry" }];
  it("typeahead in the open list: a repeated letter cycles through matches, skipping disabled ones", async () => {
    const { container, user, settle } = mount(() => <Select options={fruits} />);
    const hl = () => options().findIndex((o) => o.hasAttribute("data-highlighted"));
    await user.click(trigger(container)); await settle();
    await user.keyboard("b"); await settle();
    expect(hl()).toBe(1);
    await user.keyboard("b"); await settle();
    expect(hl()).toBe(2);
    await user.keyboard("b"); await settle();
    expect(hl()).toBe(1); // wraps, Boysenberry is disabled
    expect(document.activeElement).toBe(options()[1]);
  });
  it("typeahead in the open list: several letters match a prefix, ignoring case; Enter picks", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={fruits} onChange={fn} />);
    await user.click(trigger(container)); await settle();
    await user.keyboard("bL"); await settle();
    expect(options()[2].hasAttribute("data-highlighted")).toBe(true);
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("bl");
  });
  it("closed trigger: letters and Left/Right change the value without opening", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} onChange={fn} />);
    trigger(container).focus();
    await user.keyboard("b"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    await user.keyboard("{ArrowRight}{ArrowRight}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b"); // Gamma is disabled
    expect(fn).toHaveBeenCalledTimes(3);
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Beta");
  });
  it("submits the value with its form, tells form listeners about changes and follows form reset", async () => {
    const fn = vi.fn();
    const onFormChange = vi.fn();
    const { container, user, settle } = mount(() => (
      <form onChange={onFormChange}><Select options={opts} name="letter" defaultValue="a" onChange={fn} /></form>
    ));
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("letter")).toBe("a");
    await user.click(trigger(container)); await settle();
    await user.click(options()[1]); await settle();
    expect(new FormData(form).get("letter")).toBe("b");
    expect(onFormChange).toHaveBeenCalledTimes(1);
    form.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Alpha");
    expect(new FormData(form).get("letter")).toBe("a");
  });
  it("submits nothing when nothing is selected or when disabled", () => {
    const a = mount(() => <form><Select options={opts} name="letter" /></form>);
    expect(new FormData(a.container.querySelector("form")!).get("letter")).toBe("");
    const b = mount(() => <form><Select options={opts} name="letter" defaultValue="a" disabled /></form>);
    expect(new FormData(b.container.querySelector("form")!).has("letter")).toBe(false);
  });
  it("autofill of the hidden select updates the value", async () => {
    const fn = vi.fn();
    const { container, settle } = mount(() => <Select options={opts} name="letter" onChange={fn} />);
    const s = container.querySelector<HTMLSelectElement>("select")!;
    s.value = "b";
    s.dispatchEvent(new Event("change", { bubbles: true })); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(container.querySelector(".ds-select__value")!.textContent).toBe("Beta");
  });
  it("clicking the label focuses the trigger", async () => {
    const { container, user } = mount(() => <Select options={opts} label="Letter" />);
    await user.click(container.querySelector(".ds-select__label")!);
    expect(document.activeElement).toBe(trigger(container));
  });
  it("sets the anchor width variable on the content", async () => {
    const { container, user, settle } = mount(() => <Select options={opts} />);
    await user.click(trigger(container)); await settle(); await settle();
    expect(document.querySelector<HTMLElement>(".ds-select__content")!.style.getPropertyValue("--ds-floating-anchor-width")).toBe("0px");
  });
  it("does not open without options", async () => {
    const { container, user, settle } = mount(() => <Select options={[]} />);
    await user.click(trigger(container)); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("inside a modal: Escape and an outside press close the select only", async () => {
    const { user, settle } = mount(() => <Modal defaultOpen title="Pick"><Select options={opts} /></Modal>);
    await painted(); // the modal has moved focus in
    const t = document.querySelector<HTMLElement>(".ds-select__trigger")!;
    await user.click(t); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
    expect(document.activeElement).toBe(t);
    await user.click(t); await settle();
    await user.click(document.querySelector("[role=dialog]")!); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
  });
  it("inside a non-modal popover: picking keeps the popover open", async () => {
    const fn = vi.fn();
    const { user, settle } = mount(() => <Popover defaultOpen trigger="Open"><Select options={opts} onChange={fn} /></Popover>);
    await painted(); // the popover has moved focus in
    await user.click(document.querySelector<HTMLElement>(".ds-select__trigger")!); await settle();
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("a");
    expect(document.querySelector(".ds-popover")).toBeTruthy();
    expect(document.activeElement).toBe(document.querySelector(".ds-select__trigger"));
  });
});
