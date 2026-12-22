import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { Combobox } from "../packages/core/src/components/Combobox";
import { MultiSelect } from "../packages/core/src/components/MultiSelect";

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
    useStyles("packages/core/src/components/Combobox.css");
    const chip = container.querySelector(".ds-combobox__chip")!;
    expect([getComputedStyle(chip).overflowWrap, getComputedStyle(chip).maxWidth, getComputedStyle(chip.querySelector(".ds-combobox__chip-remove")!).flexShrink]).toEqual(["anywhere", "100%", "0"]);
    await user.click(input(container)); await settle();
    const option = options()[0];
    expect([getComputedStyle(option.querySelector(".ds-combobox__option-label")!).overflowWrap, getComputedStyle(option.querySelector(".ds-combobox__option-label")!).minWidth, getComputedStyle(option.querySelector(".ds-combobox__check")!).flexShrink]).toEqual(["anywhere", "0px", "0"]);
  });
});

describe("Combobox degenerate props", () => {
  // One table for the whole cleaning rule, the way Select's is: bad entries draw nothing, first duplicate wins.
  it.each([
    ["a non-array", undefined as unknown as typeof opts, []],
    ["a string", "apple" as unknown as typeof opts, []],
    ["bad entries and duplicates", [null, { value: "a", label: "A" }, { value: "a", label: "A2" }, { value: "b" }, { label: "B" }, { value: "c", label: "  " }, { value: "", label: "Empty" }, { value: 42, label: "Num" }, { value: "d", label: "D", disabled: "yes" as unknown as boolean }] as unknown as typeof opts, ["A", "Num", "D"]],
  ])("options as %s draw only usable options, with unique ids", async (_name, bad, expected) => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={bad} />);
    await user.click(input(container)); await settle();
    expect(labels()).toEqual(expected);
    const ids = Array.from(document.querySelectorAll("[id]")).map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    if (expected.length) expect(options()[0].getAttribute("aria-disabled")).toBeNull(); // a string "yes" does not disable
  });
  it("blank error falls back to the hint; blank hint, name and non-string placeholder draw nothing", async () => {
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} error="  " hint="H" name="  " placeholder={42 as unknown as string} />);
    const i = input(container);
    expect(i.hasAttribute("aria-invalid")).toBe(false);
    expect(container.querySelector(".ds-combobox__control--invalid")).toBeNull();
    const d = container.querySelector(`#${CSS.escape(i.getAttribute("aria-describedby")!)}`)!;
    expect(d.textContent).toBe("H");
    expect(d.classList.contains("ds-field__hint")).toBe(true);
    expect(i.placeholder).toBe("");
    expect(container.querySelector("input[type=hidden]")).toBeNull();
    const b = mount(() => <Combobox label="F" options={opts} hint="  " name=" fruit " defaultValue="apple" />);
    expect(input(b.container).hasAttribute("aria-describedby")).toBe(false);
    expect(b.container.querySelector<HTMLInputElement>("input[type=hidden]")!.name).toBe("fruit");
    const c = mount(() => <Combobox label="  " options={opts} />);
    expect(c.container.querySelector("label")).toBeNull();
    await c.user.click(input(c.container)); await settle();
    expect(document.querySelector("[role=listbox]")!.hasAttribute("aria-label")).toBe(false);
  });
  it("only boolean true disables", () => {
    for (const d of ["false" as unknown as boolean, 1 as unknown as boolean, "yes" as unknown as boolean]) {
      const { container } = mount(() => <Combobox label="F" options={opts} disabled={d} />);
      expect(input(container).disabled).toBe(false);
      expect(container.querySelector(".ds-combobox__control--disabled")).toBeNull();
    }
  });
  it("opens above the control when the list would run past the viewport bottom", async () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const r = { top: 0, left: 0, right: 0, bottom: this.classList.contains("ds-combobox__anchor") ? 700 : 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} };
      return r as DOMRect;
    });
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} />);
    await user.click(input(container)); await settle();
    expect(document.querySelector("[role=listbox]")!.classList.contains("ds-combobox__list--up")).toBe(true);
    rect.mockRestore();
  });
});

describe("Combobox allowCustomValue (Autocomplete / free-solo)", () => {
  it("commits typed free text on blur and keeps it in the input and hidden input", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Combobox label="F" options={opts} name="fruit" allowCustomValue onChange={fn} /><button>away</button></>);
    await user.click(input(container));
    await user.type(input(container), "pineapple"); await settle();
    await user.click(container.querySelector("button")!); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("pineapple");
    expect(input(container).value).toBe("pineapple");
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector<HTMLInputElement>("input[type=hidden]")!.value).toBe("pineapple");
  });
  it("commits free text on Enter when no option matches", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} allowCustomValue onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "zzz"); await settle();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("zzz");
    expect(input(container).value).toBe("zzz");
  });
  it("Enter still picks the active option, and a disabled-only match commits the raw text", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} allowCustomValue onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "an"); await settle();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("banana");
    const g = mount(() => <Combobox label="F" options={[{ value: "cherry-pie", label: "Cherry Pie", disabled: true }]} allowCustomValue onChange={fn} />);
    await g.user.click(input(g.container));
    await g.user.type(input(g.container), "Cherry Pie"); await settle();
    await g.user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("Cherry Pie");
  });
  it("normalises text that spells an option label to that option's value, trimming the ends", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Combobox label="F" options={opts} allowCustomValue onChange={fn} /><button>away</button></>);
    await user.click(input(container));
    await user.type(input(container), " BANANA "); await settle();
    await user.click(container.querySelector("button")!); await settle();
    expect(fn).toHaveBeenCalledWith("banana");
    expect(input(container).value).toBe("Banana");
  });
  it("without allowCustomValue, typed text is still discarded on blur", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Combobox label="F" options={opts} defaultValue="apple" onChange={fn} /><button>away</button></>);
    await user.click(input(container));
    await user.type(input(container), "zzz"); await settle();
    await user.click(container.querySelector("button")!); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(container).value).toBe("Apple");
  });
  it("only boolean true enables free-solo, and Escape discards typed text", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} allowCustomValue={1 as unknown as boolean} onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "zzz"); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(container).value).toBe("");
    const g = mount(() => <Combobox label="F" options={opts} defaultValue="apple" allowCustomValue onChange={fn} />);
    await g.user.click(input(g.container));
    await g.user.type(input(g.container), "zzz"); await settle();
    await g.user.keyboard("{Escape}"); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(g.container).value).toBe("Apple");
  });
  it("leaving a free-solo field blank clears a single value", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Combobox label="F" options={opts} defaultValue="apple" allowCustomValue onChange={fn} /><button>away</button></>);
    await user.click(input(container));
    await user.clear(input(container)); await settle();
    await user.click(container.querySelector("button")!); await settle();
    expect(fn).toHaveBeenCalledWith(null);
    expect(input(container).value).toBe("");
  });
  it("is controlled by value for custom text too", async () => {
    const [v, setV] = createSignal<string | null>(null);
    const { container, user, settle } = mount(() => <Combobox label="F" options={opts} allowCustomValue value={v()} onChange={(x) => setV(x)} />);
    await user.click(input(container));
    await user.type(input(container), "kiwi"); await settle();
    await user.keyboard("{Enter}"); await settle();
    expect(v()).toBe("kiwi");
    expect(input(container).value).toBe("kiwi");
  });
  it("MultiSelect turns typed free text into a chip, and re-typing a chip does not remove it", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <MultiSelect label="F" options={opts} allowCustomValue onChange={fn} />);
    await user.click(input(container));
    await user.type(input(container), "kiwi"); await settle();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith(["kiwi"]);
    expect(container.querySelector(".ds-combobox__chip")!.textContent).toContain("kiwi");
    const g = mount(() => <MultiSelect label="F" options={opts} defaultValue={["kiwi"]} allowCustomValue onChange={fn} />);
    fn.mockClear();
    await g.user.click(input(g.container));
    await g.user.type(input(g.container), "kiwi"); await settle();
    await g.user.keyboard("{Enter}"); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(g.container.querySelector(".ds-combobox__chip")!.textContent).toContain("kiwi");
  });
});
