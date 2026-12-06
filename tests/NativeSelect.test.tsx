import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { NativeSelect } from "../src/components/NativeSelect";

const sel = (c: HTMLElement) => c.querySelector("select")!;
const wrapper = (c: HTMLElement) => c.querySelector(".ds-native-select")!;
const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { label: "Group", options: [{ value: "c", label: "Gamma" }] },
];

describe("NativeSelect", () => {
  it("renders a native select with options, disabled options and optgroups; md and not invalid by default", () => {
    const { container } = mount(() => <NativeSelect options={opts} />);
    expect(sel(container).tagName).toBe("SELECT");
    expect(container.querySelectorAll("option").length).toBe(3);
    expect((container.querySelectorAll("option")[1] as HTMLOptionElement).disabled).toBe(true);
    expect(container.querySelector("optgroup")!.getAttribute("label")).toBe("Group");
    expect(container.querySelector("optgroup option")!.textContent).toBe("Gamma");
    expect(wrapper(container).classList.contains("ds-native-select--md")).toBe(true);
    expect(sel(container).hasAttribute("aria-invalid")).toBe(false);
  });
  it("renders children when no options given", () => {
    const { container } = mount(() => <NativeSelect><option value="x">X</option></NativeSelect>);
    expect(container.querySelectorAll("option").length).toBe(1);
  });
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
  it("size and invalid set wrapper modifiers, invalid sets aria-invalid, disabled reaches the select; its own props don't become select attributes (size is the select's row count)", () => {
    const { container } = mount(() => <NativeSelect options={opts} aria-label="x" size="lg" invalid disabled placeholder="Pick" defaultValue="a" fullWidth />);
    expect(wrapper(container).classList.contains("ds-native-select--lg")).toBe(true);
    expect(wrapper(container).classList.contains("ds-native-select--invalid")).toBe(true);
    expect(sel(container).getAttribute("aria-invalid")).toBe("true");
    expect(sel(container).disabled).toBe(true);
    expect(sel(container).size).toBe(0);
    for (const a of ["size", "invalid", "options", "placeholder", "defaultvalue", "fullwidth", "fullWidth"]) expect(sel(container).hasAttribute(a)).toBe(false);
  });
  // Option indexes in `opts`: Alpha 0, Beta 1, Gamma (in the optgroup) 2; a placeholder adds a disabled, empty option 0.
  it.each([
    ["without value/defaultValue/placeholder, the first option", {}, 0, "a", ["a", false, "Alpha"]],
    ["the placeholder, a disabled empty first option", { placeholder: "Pick" }, 0, "", ["", true, "Pick"]],
    ["defaultValue, the matching option inside an optgroup", { defaultValue: "c" }, 2, "c", ["a", false, "Alpha"]],
  ] as const)("initially selects %s", async (_, props, index, value, [firstValue, firstDisabled, firstText]) => {
    const { container, settle } = mount(() => <NativeSelect aria-label="x" options={opts} {...props} />);
    const first = container.querySelector("option")!;
    expect([first.value, first.disabled, first.textContent]).toEqual([firstValue, firstDisabled, firstText]);
    const check = () => { expect(sel(container).selectedIndex).toBe(index); expect(sel(container).value).toBe(value); };
    check();
    await settle();
    check();
  });
  it("fills its container by default, like the other form fields; fullWidth={false} sizes it to its content", () => {
    const width = (ui: () => any) => {
      useStyles("src/components/NativeSelect.css");
      return getComputedStyle(wrapper(mount(ui).container)).width;
    };
    expect(width(() => <NativeSelect aria-label="x" options={opts} />)).toBe("100%");
    expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth />)).toBe("100%");
    expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth={false} />)).not.toBe("100%");
  });
});
