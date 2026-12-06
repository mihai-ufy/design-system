import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { MultiSelect, type MultiSelectProps } from "../src/components/MultiSelect";

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
  { value: "d", label: "Delta" },
];
const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[role=combobox]")!;
const options = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));
const chips = (c: HTMLElement) => Array.from(c.querySelectorAll(".ds-combobox__chip")).map((x) => x.textContent!);
const remove = (c: HTMLElement, label: string) => c.querySelector<HTMLButtonElement>(`[aria-label='Remove ${label}']`)!;
/** What the form around the field posts, as name=value. */
const posted = (c: HTMLElement) => [...new FormData(c.querySelector("form")!)].map(([k, v]) => `${k}=${v}`);
/** The chips, the input's text and placeholder, whether the list is open, and what the form posts. */
const field = (c: HTMLElement) => ({
  chips: chips(c),
  text: input(c).value,
  placeholder: input(c).getAttribute("placeholder"),
  expanded: input(c).getAttribute("aria-expanded"),
  posted: posted(c),
});
/** The open list: the options shown, the selected ones (aria-selected="true" and a check mark) and the active one. */
const list = () => {
  for (const o of options()) {
    const on = o.getAttribute("aria-selected") === "true";
    expect([o.getAttribute("aria-selected"), !!o.querySelector(".ds-combobox__check")]).toEqual([on ? "true" : "false", on]);
  }
  return {
    multiselectable: document.querySelector("[role=listbox]")!.getAttribute("aria-multiselectable"),
    shown: options().map((o) => o.textContent),
    selected: options().filter((o) => o.getAttribute("aria-selected") === "true").map((o) => o.textContent),
    active: document.querySelector("[role=option][data-active]")?.textContent,
  };
};
const all = ["Alpha", "Beta", "Gamma", "Delta"];

/** The root's class and style, the label, the control's class, the input's state, its description, the chips and their remove buttons, what the form posts. */
const look = (c: HTMLElement) => {
  const i = input(c);
  const desc = i.getAttribute("aria-describedby");
  const d = desc ? c.querySelector(`#${CSS.escape(desc)}`)! : null;
  return {
    root: [c.querySelector(".ds-combobox")!.getAttribute("class"), c.querySelector(".ds-combobox")!.getAttribute("style")],
    labels: [...i.labels!].map((l) => l.textContent),
    control: c.querySelector(".ds-combobox__control")!.getAttribute("class"),
    input: { disabled: i.disabled, placeholder: i.getAttribute("placeholder"), invalid: i.getAttribute("aria-invalid") },
    described: d && [d.getAttribute("class"), d.textContent],
    chips: [...c.querySelectorAll(".ds-combobox__chip")].map((x) => {
      const b = x.querySelector("button")!;
      return [x.textContent, b.getAttribute("aria-label"), b.type, b.tabIndex, b.disabled];
    }),
    posted: posted(c),
  };
};
const base: ReturnType<typeof look> = {
  root: ["ds-field ds-combobox", null],
  labels: ["L"],
  control: "ds-combobox__control",
  input: { disabled: false, placeholder: null, invalid: null },
  described: null,
  chips: [],
  posted: [],
};

describe("MultiSelect", () => {
  it.each([
    ["nothing selected: the placeholder shows", { placeholder: "Pick" }, { input: { ...base.input, placeholder: "Pick" } }],
    [
      "defaultValue: one chip per value in its order (not the options'), each with a named remove button out of the tab order; no placeholder; nothing posted without name",
      { placeholder: "Pick", defaultValue: ["d", "a"] },
      { chips: [["Delta", "Remove Delta", "button", -1, false], ["Alpha", "Remove Alpha", "button", -1, false]] },
    ],
    [
      "name: one hidden input per selected value",
      { defaultValue: ["a", "d"], name: "x" },
      { chips: [["Alpha", "Remove Alpha", "button", -1, false], ["Delta", "Remove Delta", "button", -1, false]], posted: ["x=a", "x=d"] },
    ],
    [
      "disabled: the input and the remove buttons are disabled",
      { defaultValue: ["a"], disabled: true },
      { control: "ds-combobox__control ds-combobox__control--disabled", input: { ...base.input, disabled: true }, chips: [["Alpha", "Remove Alpha", "button", -1, true]] },
    ],
    [
      "hint (described-by), class and style on the root",
      { hint: "Hint", class: "mine", style: { width: "500px" } },
      { root: ["ds-field ds-combobox mine", "width: 500px;"], described: ["ds-field__hint", "Hint"] },
    ],
    [
      "error: replaces the hint, aria-invalid and the invalid control",
      { hint: "Hint", error: "Required" },
      { control: "ds-combobox__control ds-combobox__control--invalid", input: { ...base.input, invalid: "true" }, described: ["ds-field__error", "Required"] },
    ],
  ] as [string, Partial<MultiSelectProps>, Partial<ReturnType<typeof look>>][])("renders %s", (_, props, expected) => {
    const { container } = mount(() => <form><MultiSelect label="L" options={opts} {...props} /></form>);
    expect(look(container)).toEqual({ ...base, ...expected });
  });

  it.each([{ withOnChange: true }, { withOnChange: false }])(
    "picking (onChange passed: $withOnChange): a click or Enter on an option adds it as the last chip, again removes it; the list stays open and the filter clears; a disabled option is ignored; the list opens on the first selected option in list order",
    async ({ withOnChange }) => {
      const fn = vi.fn();
      const { container, user } = mount(() => <form><MultiSelect label="L" options={opts} name="x" placeholder="Pick" onChange={withOnChange ? fn : undefined} /></form>);
      await user.click(input(container)); await settle();
      expect(field(container)).toEqual({ chips: [], text: "", placeholder: "Pick", expanded: "true", posted: [] });
      // Nothing selected: the first option is active.
      expect(list()).toEqual({ multiselectable: "true", shown: all, selected: [], active: "Alpha" });
      expect(document.querySelector("[role=listbox]")!.getAttribute("aria-label")).toBe("L");
      await user.click(options()[2]); await settle();
      expect(field(container)).toEqual({ chips: [], text: "", placeholder: "Pick", expanded: "true", posted: [] });

      await user.type(input(container), "bet"); await settle();
      expect(list()).toEqual({ multiselectable: "true", shown: ["Beta"], selected: [], active: "Beta" });
      await user.click(options()[0]); await settle();
      expect(field(container)).toEqual({ chips: ["Beta"], text: "", placeholder: null, expanded: "true", posted: ["x=b"] });
      expect(list()).toMatchObject({ shown: all, selected: ["Beta"] });
      await user.click(options()[3]); await settle();
      expect(field(container)).toEqual({ chips: ["Beta", "Delta"], text: "", placeholder: null, expanded: "true", posted: ["x=b", "x=d"] });
      await user.click(options()[1]); await settle();
      expect(field(container)).toEqual({ chips: ["Delta"], text: "", placeholder: null, expanded: "true", posted: ["x=d"] });

      await user.keyboard("{Escape}"); await settle();
      expect([input(container).getAttribute("aria-expanded"), document.querySelector("[role=listbox]")]).toEqual(["false", null]);
      await user.keyboard("{ArrowDown}"); await settle();
      expect(list().active).toBe("Delta");
      // Arrows wrap; Enter adds the active option after the chips already there.
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}"); await settle();
      expect(field(container)).toEqual({ chips: ["Delta", "Beta"], text: "", placeholder: null, expanded: "true", posted: ["x=d", "x=b"] });
      expect(list()).toEqual({ multiselectable: "true", shown: all, selected: ["Beta", "Delta"], active: "Beta" });
      // Reopening starts on Beta, the first selected option in list order, though Delta was picked first.
      await user.keyboard("{Escape}{ArrowUp}"); await settle();
      expect(list().active).toBe("Beta");
      await user.keyboard("{Enter}"); await settle();
      expect(field(container)).toEqual({ chips: ["Delta"], text: "", placeholder: null, expanded: "true", posted: ["x=d"] });
      await user.keyboard("{ArrowDown}"); await settle();
      expect(list().active).toBe("Gamma");
      await user.keyboard("{Enter}"); await settle();
      expect(field(container)).toEqual({ chips: ["Delta"], text: "", placeholder: null, expanded: "true", posted: ["x=d"] });
      expect(fn.mock.calls).toEqual(withOnChange ? [[["b"]], [["b", "d"]], [["d"]], [["d", "b"]], [["d"]]] : []);
    },
  );

  it.each([{ withOnChange: true }, { withOnChange: false }])(
    "removing (onChange passed: $withOnChange): a chip's remove button removes its value; Backspace in an empty input removes the last chip, and only edits the text while there is some; with nothing left it still calls onChange([])",
    async ({ withOnChange }) => {
      const fn = vi.fn();
      const { container, user } = mount(() => <form><MultiSelect label="L" options={opts} name="x" placeholder="Pick" defaultValue={["a", "b", "d"]} onChange={withOnChange ? fn : undefined} /></form>);
      expect(field(container)).toEqual({ chips: ["Alpha", "Beta", "Delta"], text: "", placeholder: null, expanded: "false", posted: ["x=a", "x=b", "x=d"] });
      await user.click(input(container)); await settle();
      expect(list()).toEqual({ multiselectable: "true", shown: all, selected: ["Alpha", "Beta", "Delta"], active: "Alpha" });
      expect(remove(container, "Alpha").type).toBe("button");
      await user.click(remove(container, "Alpha")); await settle();
      expect(field(container)).toMatchObject({ chips: ["Beta", "Delta"], posted: ["x=b", "x=d"] });
      expect(fn.mock.calls).toEqual(withOnChange ? [[["b", "d"]]] : []);

      await user.click(input(container));
      await user.type(input(container), "x{Backspace}"); await settle();
      expect(field(container)).toMatchObject({ chips: ["Beta", "Delta"], text: "" });
      expect(fn).toHaveBeenCalledTimes(withOnChange ? 1 : 0);
      await user.keyboard("{Backspace}"); await settle();
      expect(field(container)).toMatchObject({ chips: ["Beta"], placeholder: null, posted: ["x=b"] });
      await user.keyboard("{Backspace}"); await settle();
      expect(field(container)).toMatchObject({ chips: [], placeholder: "Pick", posted: [] });
      await user.keyboard("{Backspace}"); await settle();
      expect(field(container)).toMatchObject({ chips: [], placeholder: "Pick", posted: [] });
      expect(fn.mock.calls).toEqual(withOnChange ? [[["b", "d"]], [["b"]], [[]], [[]]] : []);
    },
  );

  it("controlled: a pick, a chip's remove button and Backspace only call onChange; the chips, the list and what is posted follow value", async () => {
    const [value, setValue] = createSignal(["a"]);
    const fn = vi.fn();
    const { container, user } = mount(() => <form><MultiSelect label="L" options={opts} name="x" value={value()} onChange={fn} /></form>);
    expect(field(container)).toMatchObject({ chips: ["Alpha"], posted: ["x=a"] });
    await user.click(input(container));
    await user.click(options()[1]); await settle();
    expect(fn.mock.calls).toEqual([[["a", "b"]]]);
    expect([field(container).chips, list().selected]).toEqual([["Alpha"], ["Alpha"]]);
    await user.click(remove(container, "Alpha")); await settle();
    await user.click(input(container));
    await user.keyboard("{Backspace}"); await settle();
    expect(fn.mock.calls).toEqual([[["a", "b"]], [[]], [[]]]);
    expect(field(container)).toMatchObject({ chips: ["Alpha"], posted: ["x=a"] });
    setValue(["d", "a"]); await settle();
    expect(field(container)).toMatchObject({ chips: ["Delta", "Alpha"], posted: ["x=d", "x=a"] });
    expect(list().selected).toEqual(["Alpha", "Delta"]);
  });
});
