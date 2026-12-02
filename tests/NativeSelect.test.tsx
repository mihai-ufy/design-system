import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { NativeSelect } from "../src/components/NativeSelect";

const sel = (c: HTMLElement) => c.querySelector("select")!;
const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { label: "Group", options: [{ value: "c", label: "Gamma" }] },
];

describe("NativeSelect", () => {
  it("renders a native select with options and optgroups", () => {
    const { container } = mount(() => <NativeSelect options={opts} />);
    expect(sel(container).tagName).toBe("SELECT");
    expect(container.querySelectorAll("option").length).toBe(3);
    expect(container.querySelector("optgroup")!.getAttribute("label")).toBe("Group");
    expect(container.querySelector("optgroup option")!.textContent).toBe("Gamma");
  });
  it("disabled option", () => {
    const { container } = mount(() => <NativeSelect options={opts} />);
    expect((container.querySelectorAll("option")[1] as HTMLOptionElement).disabled).toBe(true);
  });
  it("renders children when no options given", () => {
    const { container } = mount(() => <NativeSelect><option value="x">X</option></NativeSelect>);
    expect(container.querySelectorAll("option").length).toBe(1);
  });
  it("placeholder is a disabled empty option selected by default", () => {
    const { container } = mount(() => <NativeSelect options={opts} placeholder="Pick" />);
    const first = container.querySelector("option")! as HTMLOptionElement;
    expect(first.value).toBe("");
    expect(first.disabled).toBe(true);
    expect(sel(container).value).toBe("");
  });
  it("defaultValue selects an option", () => {
    const { container } = mount(() => <NativeSelect options={opts} defaultValue="c" />);
    expect(sel(container).value).toBe("c");
  });
  it("fires onChange with the value", () => {
    let got = "";
    const { container } = mount(() => <NativeSelect options={opts} onChange={(e) => (got = e.currentTarget.value)} />);
    sel(container).value = "c";
    sel(container).dispatchEvent(new Event("change", { bubbles: true }));
    expect(got).toBe("c");
  });
  it("defaults to md; sm/lg modifiers", () => {
    expect(mount(() => <NativeSelect options={opts} />).container.querySelector(".ds-native-select")!.classList.contains("ds-native-select--md")).toBe(true);
    expect(mount(() => <NativeSelect options={opts} size="lg" />).container.querySelector(".ds-native-select")!.classList.contains("ds-native-select--lg")).toBe(true);
  });
  it("disabled", () => {
    const { container } = mount(() => <NativeSelect options={opts} disabled />);
    expect(sel(container).disabled).toBe(true);
  });
  it("invalid sets aria-invalid and modifier", () => {
    const { container } = mount(() => <NativeSelect options={opts} invalid />);
    expect(sel(container).getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".ds-native-select")!.classList.contains("ds-native-select--invalid")).toBe(true);
  });
  it("not invalid by default", () => {
    const { container } = mount(() => <NativeSelect options={opts} />);
    expect(sel(container).hasAttribute("aria-invalid")).toBe(false);
  });
  it("passes attributes to select, class to wrapper, hides icon from AT", () => {
    const { container } = mount(() => <NativeSelect options={opts} name="n" aria-label="Pick" class="x" />);
    expect(sel(container).getAttribute("name")).toBe("n");
    expect(sel(container).getAttribute("aria-label")).toBe("Pick");
    expect(container.querySelector(".ds-native-select")!.classList.contains("x")).toBe(true);
    expect(container.querySelector(".ds-native-select__icon")!.getAttribute("aria-hidden")).toBe("true");
    for (const a of ["size", "invalid", "options", "placeholder"]) expect(sel(container).hasAttribute(a)).toBe(false);
  });
  it("its own props don't become select attributes (size would turn it into a listbox)", () => {
    const { container } = mount(() => <NativeSelect options={opts} aria-label="x" size="lg" invalid placeholder="Pick" defaultValue="a" />);
    expect(sel(container).size).toBe(0);
    for (const a of ["size", "invalid", "placeholder", "defaultvalue"]) expect(sel(container).hasAttribute(a)).toBe(false);
  });
});

describe("NativeSelect initial selection", () => {
  it("without value/defaultValue/placeholder the first option is selected", async () => {
    const { container, settle } = mount(() => <NativeSelect aria-label="x" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />);
    await settle();
    expect(container.querySelector("select")!.selectedIndex).toBe(0);
    expect(container.querySelector("select")!.value).toBe("a");
  });
  it("placeholder option is actually selected (selectedIndex 0)", async () => {
    const { container, settle } = mount(() => <NativeSelect aria-label="x" placeholder="Pick" options={[{ value: "a", label: "A" }]} />);
    await settle();
    const s = container.querySelector("select")!;
    expect(s.selectedIndex).toBe(0);
    expect(s.value).toBe("");
  });
  it("defaultValue selects the matching option inside optgroups", async () => {
    const { container, settle } = mount(() => <NativeSelect aria-label="x" defaultValue="b" options={[{ label: "G", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] }]} />);
    await settle();
    expect(container.querySelector("select")!.value).toBe("b");
  });
  describe("fullWidth", () => {
    const width = (ui: () => any) => {
      useStyles("src/components/NativeSelect.css");
      return getComputedStyle(mount(ui).container.querySelector(".ds-native-select")!).width;
    };
    it("fills its container by default, like the other form fields", () => {
      expect(width(() => <NativeSelect aria-label="x" options={opts} />)).toBe("100%");
      expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth />)).toBe("100%");
    });
    it("fullWidth={false} sizes to its content", () => {
      expect(width(() => <NativeSelect aria-label="x" options={opts} fullWidth={false} />)).not.toBe("100%");
    });
    it("does not leak fullWidth onto the select", () => {
      const { container } = mount(() => <NativeSelect aria-label="x" options={opts} fullWidth />);
      expect(container.querySelector("select")!.hasAttribute("fullwidth")).toBe(false);
      expect(container.querySelector("select")!.hasAttribute("fullWidth")).toBe(false);
    });
  });
});
