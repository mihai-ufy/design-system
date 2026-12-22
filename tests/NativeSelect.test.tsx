import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { NativeSelect } from "../packages/core/src/components/NativeSelect";

const sel = (c: HTMLElement) => c.querySelector("select")!;
const wrapper = (c: HTMLElement) => c.querySelector(".ds-native-select")!;
const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { label: "Group", options: [{ value: "c", label: "Gamma" }] },
];

describe("NativeSelect", () => {
  it("passes attributes and onChange to the select, class to the wrapper, hides the icon from AT", () => {
    let got = "";
    const { container } = mount(() => <NativeSelect options={opts} name="n" aria-label="Pick" class="x" onChange={(e) => (got = e.currentTarget.value)} />);
    expect(sel(container).getAttribute("name")).toBe("n");
    expect(sel(container).getAttribute("aria-label")).toBe("Pick");
    expect(wrapper(container).classList.contains("x")).toBe(true);
    expect(container.querySelector(".ds-native-select__icon")!.getAttribute("aria-hidden")).toBe("true");
    sel(container).value = "c";
    sel(container).dispatchEvent(new Event("change", { bubbles: true }));
    expect(got).toBe("c");
  });
  it("size and invalid set wrapper modifiers, invalid sets aria-invalid, disabled reaches the select; its own props don't become select attributes (size is the select's row count, multiple would draw a listbox under the chevron)", () => {
    const { container } = mount(() => <NativeSelect options={opts} aria-label="x" size="lg" invalid disabled placeholder="Pick" defaultValue="a" fullWidth multiple />);
    expect(wrapper(container).classList.contains("ds-native-select--lg")).toBe(true);
    expect(wrapper(container).classList.contains("ds-native-select--invalid")).toBe(true);
    expect(sel(container).getAttribute("aria-invalid")).toBe("true");
    expect(sel(container).disabled).toBe(true);
    expect(sel(container).size).toBe(0);
    expect(sel(container).multiple).toBe(false);
    for (const a of ["size", "invalid", "options", "placeholder", "defaultvalue", "fullwidth", "fullWidth", "multiple"]) expect(sel(container).hasAttribute(a)).toBe(false);
  });
  // Option indexes in `opts`: Alpha 0, Beta 1, Gamma (in the optgroup) 2; a placeholder adds a disabled, empty option 0.
  it.each([
    ["without value/defaultValue/placeholder, the first option", {}, 0, "a", ["a", false, "Alpha"]],
    ["the placeholder, a disabled empty first option", { placeholder: "Pick" }, 0, "", ["", true, "Pick"]],
    ["defaultValue, the matching option inside an optgroup", { defaultValue: "c" }, 2, "c", ["a", false, "Alpha"]],
    // Degenerate initials read as unset: an unknown defaultValue or a blank placeholder leaves no selection
    // (selectedIndex -1) unless the browser picks the first option.
    ["an unknown defaultValue, the first option", { defaultValue: "missing" }, 0, "a", ["a", false, "Alpha"]],
    ["a blank placeholder, the first option and no placeholder option", { placeholder: "  " }, 0, "a", ["a", false, "Alpha"]],
    ["an empty defaultValue with no placeholder, the first option", { defaultValue: "" }, 0, "a", ["a", false, "Alpha"]],
  ] as const)("initially selects %s", async (_, props, index, value, [firstValue, firstDisabled, firstText]) => {
    const { container, settle } = mount(() => <NativeSelect aria-label="x" options={opts} {...props} />);
    const first = container.querySelector("option")!;
    expect([first.value, first.disabled, first.textContent]).toEqual([firstValue, firstDisabled, firstText]);
    const check = () => { expect(sel(container).selectedIndex).toBe(index); expect(sel(container).value).toBe(value); };
    check();
    await settle();
    check();
  });
type AttrCheck = { disabled?: boolean; required?: boolean; ariaLabel?: string | null; ariaLabelledby?: string | null; id?: string | null; name?: string | null; cls?: string; badClass?: string };

  // Degenerate props draw the nearest usable thing instead of crashing, leaking a bogus class or an empty select.
  // Each row: props, the drawn options as [value, text, disabled], selectedIndex, value, optgroup labels, size class.
  it.each([
    ["options as given: md by default, not invalid", { options: opts }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", undefined],
    ["an unknown size, md", { options: opts, size: "huge" as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", undefined],
    ["a blank size, md", { options: opts, size: "" as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", undefined],
    ["empty options, children instead", { options: [], children: <option value="kid">Kid</option> }, [["kid", "Kid", false]], 0, "kid", [], "md", undefined],
    ["non-array options, children instead", { options: "a" as never, children: <option value="kid">Kid</option> }, [["kid", "Kid", false]], 0, "kid", [], "md", undefined],
    ["null and string entries, only the usable option", { options: [null, "x", { value: "a", label: "Alpha" }] as never }, [["a", "Alpha", false]], 0, "a", [], "md", undefined],
    ["options without a value or with a blank label, dropped", { options: [{ label: "Only" }, { value: "b", label: "  " }, { value: "c", label: "Gamma" }] as never }, [["c", "Gamma", false]], 0, "c", [], "md", undefined],
    ["a numeric value, stringified", { options: [{ value: 42, label: "42" }] as never }, [["42", "42", false]], 0, "42", [], "md", undefined],
    ["an empty group, dropped", { options: [{ label: "G", options: [] }, { value: "a", label: "Alpha" }] }, [["a", "Alpha", false]], 0, "a", [], "md", undefined],
    ["a group without an options array, dropped", { options: [{ label: "G" }, { value: "a", label: "Alpha" }] as never }, [["a", "Alpha", false]], 0, "a", [], "md", undefined],
    ["a group with a blank label, flattened", { options: [{ label: "  ", options: [{ value: "a", label: "Alpha" }] }] }, [["a", "Alpha", false]], 0, "a", [], "md", undefined],
    ["multiple, dropped: a single select", { options: opts, multiple: true as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", undefined],
    ["disabled and required as strings, neither counts", { options: opts, disabled: "false" as never, required: "false" as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { disabled: false, required: false }],
    ["disabled and required as 1, neither counts", { options: opts, disabled: 1 as never, required: 1 as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { disabled: false, required: false }],
    ["disabled and required as true, both count", { options: opts, disabled: true, required: true }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { disabled: true, required: true }],
    ["blank and non-string aria names, no aria name", { options: opts, "aria-label": "  ", "aria-labelledby": 42 as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { ariaLabel: null, ariaLabelledby: null }],
    ["usable aria names, passed through", { options: opts, "aria-label": "Pick", "aria-labelledby": "lbl" }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { ariaLabel: "Pick", ariaLabelledby: "lbl" }],
    ["blank id and name, none drawn", { options: opts, id: "  ", name: "  " }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { id: null, name: null }],
    ["usable id and name, passed through", { options: opts, id: "pick", name: "pick" }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { id: "pick", name: "pick" }],
    ["a numeric class, no 123 class", { options: opts, class: 123 as never }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { badClass: "123" }],
    ["a usable class, on the wrapper", { options: opts, class: "x" }, [["a", "Alpha", false], ["b", "Beta", true], ["c", "Gamma", false]], 0, "a", ["Group"], "md", { cls: "x" }],
  ] as const)("sanitizes %s", (_, props, drawn, index, value, groups, size, attrs: AttrCheck | undefined) => {
    const { container } = mount(() => <NativeSelect aria-label="x" {...props} />);
    expect([...sel(container).options].map((o) => [o.value, o.textContent, o.disabled])).toEqual(drawn);
    expect(sel(container).selectedIndex).toBe(index);
    expect(sel(container).value).toBe(value);
    expect([...container.querySelectorAll("optgroup")].map((g) => g.getAttribute("label"))).toEqual(groups);
    expect(wrapper(container).classList.contains(`ds-native-select--${size}`)).toBe(true);
    if (props.multiple) expect(sel(container).multiple).toBe(false);
    if (attrs) {
      if ("disabled" in attrs) expect(sel(container).disabled).toBe(attrs.disabled);
      if ("required" in attrs) expect(sel(container).required).toBe(attrs.required);
      if ("ariaLabel" in attrs) expect(sel(container).getAttribute("aria-label")).toBe(attrs.ariaLabel);
      if ("ariaLabelledby" in attrs) expect(sel(container).getAttribute("aria-labelledby")).toBe(attrs.ariaLabelledby);
      if ("id" in attrs) expect(sel(container).getAttribute("id")).toBe(attrs.id);
      if ("name" in attrs) expect(sel(container).getAttribute("name")).toBe(attrs.name);
      if (attrs.cls) expect(wrapper(container).classList.contains(attrs.cls)).toBe(true);
      if (attrs.badClass) expect(wrapper(container).classList.contains(attrs.badClass)).toBe(false);
    }
    if (size === "md" && !("size" in props)) expect(wrapper(container).classList.contains("ds-native-select--md")).toBe(true);
  });
  it("fills its container by default, like the other form fields; fullWidth={false} sizes it to its content", () => {
    const width = (ui: () => any) => {
      useStyles("packages/core/src/components/NativeSelect.css");
      return getComputedStyle(wrapper(mount(ui).container)).width;
    };
    expect(width(() => <NativeSelect aria-label="x" options={opts} />)).toBe("100%");
    expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth />)).toBe("100%");
    expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth={false} />)).not.toBe("100%");
    useStyles("packages/core/src/components/NativeSelect.css");
    const style = getComputedStyle(wrapper(mount(() => <NativeSelect aria-label="x" options={opts} />).container));
    expect(style.minWidth).toBe("0px");
    expect(style.maxWidth).toBe("100%");
  });
});
