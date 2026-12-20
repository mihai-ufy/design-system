import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { Combobox } from "../src/components/Combobox";
import { MultiSelect } from "../src/components/MultiSelect";

const opts = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];
const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[role=combobox]")!;
const options = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));
const labels = () => options().map((o) => o.textContent!);

describe("Combobox", () => {
  it("renders labelled combobox, closed by default", () => {
    const { container } = mount(() => <Combobox label="Fruit" options={opts} placeholder="Pick" />);
    const i = input(container);
    expect(container.querySelector("label")!.textContent).toBe("Fruit");
    expect(container.querySelector("label")!.getAttribute("for")).toBe(i.id);
    expect(i.getAttribute("aria-expanded")).toBe("false");
    expect(i.getAttribute("aria-autocomplete")).toBe("list");
    expect(i.getAttribute("autocomplete")).toBe("off");
    expect(i.placeholder).toBe("Pick");
    expect(i.getAttribute("aria-controls")).toBe(`${i.id}-list`);
    expect(i.hasAttribute("aria-activedescendant")).toBe(false);
    expect(i.hasAttribute("aria-invalid")).toBe(false);
    expect(i.hasAttribute("aria-describedby")).toBe(false);
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("opens on focus/click and lists all options with aria-selected", async () => {
    const { container, user, settle } = mount(() => <Combobox label="Fruit" options={opts} defaultValue="banana" />);
    await user.click(input(container)); await settle();
    expect(input(container).getAttribute("aria-expanded")).toBe("true");
    const lb = document.querySelector("[role=listbox]")!;
    expect(lb.id).toBe(input(container).getAttribute("aria-controls"));
    expect(lb.getAttribute("aria-label")).toBe("Fruit");
    expect(lb.hasAttribute("aria-multiselectable")).toBe(false);
    expect(labels()).toEqual(["Apple", "Banana", "Cherry", "Date"]);
    expect(options().map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "true", "false", "false"]);
    expect(options()[2].getAttribute("aria-disabled")).toBe("true");
    expect(options()[0].hasAttribute("aria-disabled")).toBe(false);
    expect(options()[1].querySelector(".ds-combobox__check")).toBeTruthy();
    expect(options()[0].querySelector(".ds-combobox__check")).toBeNull();
  });
  it("filters case-insensitively as you type, shows empty state", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container));
    await user.type(input(container), "AN"); await settle();
    expect(labels()).toEqual(["Banana"]);
    await user.clear(input(container)); await user.type(input(container), "zzz"); await settle();
    expect(document.querySelector(".ds-combobox__empty")!.textContent).toBe("No results");
    expect(options().length).toBe(0);
  });
  it("supports a custom filter", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} filter={(o, q) => o.value.startsWith(q)} />);
    await user.click(input(container));
    await user.type(input(container), "d"); await settle();
    expect(labels()).toEqual(["Date"]);
  });
  it("selects with click, fires onChange, closes and shows label", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} onChange={fn} />);
    await user.click(input(container));
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenCalledWith("banana");
    expect(input(container).value).toBe("Banana");
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("arrows skip disabled options, hover and click cannot activate them", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} onChange={fn} />);
    await user.click(input(container)); await settle();
    const active = () => document.querySelector("[data-active]")!.textContent!;
    expect(active()).toBe("Apple");
    await user.hover(options()[2]); await settle();
    expect(active()).toBe("Apple");
    expect(input(container).getAttribute("aria-activedescendant")).toBe(options()[0].id);
    await user.click(options()[2]); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(container).getAttribute("aria-expanded")).toBe("true");
    // Apple -> Banana -> Date: the disabled Cherry is skipped, so Enter lands on Date.
    await user.keyboard("{ArrowDown}{ArrowDown}"); await settle();
    expect(active()).toBe("Date");
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("date");
  });
  it("keyboard: ArrowDown opens, arrows move with wrap, Enter selects", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} onChange={fn} />);
    input(container).focus(); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(input(container).getAttribute("aria-expanded")).toBe("true");
    const active = () => document.querySelector("[data-active]")!.textContent!;
    expect(active()).toBe("Apple");
    expect(input(container).getAttribute("aria-activedescendant")).toBe(options()[0].id);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe("Banana");
    await user.keyboard("{ArrowUp}{ArrowUp}"); await settle();
    expect(active()).toBe("Date");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe("Apple");
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("banana");
    expect(input(container).value).toBe("Banana");
  });
  it("Enter when closed does nothing; Escape closes and discards the query", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} defaultValue="apple" onChange={fn} />);
    expect(input(container).value).toBe("Apple");
    await user.click(input(container));
    await user.type(input(container), "x"); await settle();
    expect(input(container).value).toBe("Applex");
    await user.keyboard("{Escape}"); await settle();
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    expect(input(container).value).toBe("Apple");
    await user.keyboard("{Enter}");
    expect(fn).not.toHaveBeenCalled();
  });
  it("typing resets the active option to the first match", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container));
    await user.keyboard("{ArrowDown}{ArrowDown}"); await settle();
    await user.keyboard("a"); await settle();
    expect(document.querySelector("[data-active]")!.textContent).toBe("Apple");
  });
  it("reopening starts on the selected option, not the last active one", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container));
    await user.keyboard("da{Enter}"); await settle();
    expect(input(container).value).toBe("Date");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.querySelector("[data-active]")!.textContent).toBe("Date");
    await user.keyboard("{Escape}"); await settle();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(document.querySelector("[data-active]")!.textContent).toBe("Date");
  });
  it("scrolls the active option into view (focus stays in the input)", async () => {
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container)); await settle();
    spy.mockClear();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(spy.mock.contexts.at(-1)).toBe(options()[3]);
    spy.mockRestore();
  });
  it("hovering moves the active option", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container));
    await user.hover(options()[3]); await settle();
    expect(options()[3].hasAttribute("data-active")).toBe(true);
    expect(options()[0].hasAttribute("data-active")).toBe(false);
  });
  it("blur closes the list", async () => {
    const { container, user, settle } = mount(() => <><Combobox label="F" options={opts} /><button>x</button></>);
    await user.click(input(container)); await settle();
    await user.click(container.querySelector("button")!); await settle();
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("is controlled by value; setting it back to null clears the input", async () => {
    const fn = vi.fn();
    const [v, setV] = createSignal<string | null>(null);
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} value={v()} onChange={(x) => { fn(x); setV(x); }} />);
    await user.click(input(container));
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenCalledWith("banana");
    expect(input(container).value).toBe("Banana");
    setV(null); await settle();
    expect(input(container).value).toBe("");
    setV("date"); await settle();
    expect(input(container).value).toBe("Date");
  });
  it("disabled blocks interaction", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} disabled />);
    expect(input(container).disabled).toBe(true);
    expect(container.querySelector(".ds-combobox__control--disabled")).toBeTruthy();
    await user.click(input(container)); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
  });
  it("error state sets aria-invalid, describedby and message", () => {
    const { container } = mount(() => <Combobox label="F" options={opts} error="Required" hint="Hint" />);
    const i = input(container);
    expect(i.getAttribute("aria-invalid")).toBe("true");
    const d = container.querySelector(`#${CSS.escape(i.getAttribute("aria-describedby")!)}`)!;
    expect(d.textContent).toBe("Required");
    expect(d.classList.contains("ds-field__error")).toBe(true);
    expect(container.querySelector(".ds-combobox__control--invalid")).toBeTruthy();
    expect(container.querySelector(".ds-combobox__control--disabled")).toBeNull();
  });
  it("hint is described-by when no error", () => {
    const { container } = mount(() => <Combobox label="F" options={opts} hint="Hint" class="mine" />);
    const i = input(container);
    const d = container.querySelector(`#${CSS.escape(i.getAttribute("aria-describedby")!)}`)!;
    expect(d.textContent).toBe("Hint");
    expect(d.classList.contains("ds-field__hint")).toBe(true);
    expect(container.querySelector(".ds-combobox__control--invalid")).toBeNull();
    expect(container.firstElementChild!.classList.contains("mine")).toBe(true);
  });
  it("renders no hidden input without name; hidden input with name", async () => {
    const a = mount(() => <Combobox label="F" options={opts} defaultValue="apple" />);
    expect(a.container.querySelector("input[type=hidden]")).toBeNull();
    const b = mount(() => <Combobox label="F" options={opts} defaultValue="apple" name="fruit" />);
    const h = b.container.querySelector<HTMLInputElement>("input[type=hidden]")!;
    expect(h.name).toBe("fruit");
    expect(h.value).toBe("apple");
  });
  it("gives unique ids to multiple instances", () => {
    const { container } = mount(() => <><Combobox label="A" options={opts} /><Combobox label="B" options={opts} /></>);
    const [a, b] = Array.from(container.querySelectorAll("input"));
    expect(a.id).not.toBe(b.id);
  });

  it("forwards class and style to the root", () => {
    const { container } = mount(() => <Combobox label="F" options={opts} class="extra" style={{ width: "500px" }} />);
    const root = container.querySelector<HTMLElement>(".ds-combobox")!;
    expect(root.classList.contains("extra")).toBe(true);
    expect(root.style.width).toBe("500px");
  });
});

describe("Combobox long labels", () => {
  it("options and chips break an unbreakable word instead of overflowing", async () => {
    const long = [{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }];
    const { container, user, settle } = mount(() => <MultiSelect label="F" options={long} defaultValue={["long"]} />);
    useStyles("src/components/Combobox.css");
    const chip = container.querySelector(".ds-combobox__chip")!;
    expect([getComputedStyle(chip).overflowWrap, getComputedStyle(chip).maxWidth, getComputedStyle(chip.querySelector(".ds-combobox__chip-remove")!).flexShrink]).toEqual(["anywhere", "100%", "0"]);
    await user.click(input(container)); await settle();
    const option = options()[0];
    expect([getComputedStyle(option.querySelector(".ds-combobox__option-label")!).overflowWrap, getComputedStyle(option.querySelector(".ds-combobox__option-label")!).minWidth, getComputedStyle(option.querySelector(".ds-combobox__check")!).flexShrink]).toEqual(["anywhere", "0px", "0"]);
  });
});
