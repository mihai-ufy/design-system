import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Checkbox } from "../src/components/Checkbox";

const input = (c: HTMLElement) => c.querySelector("input")!;

describe("Checkbox", () => {
  it("renders label, default size, role checkbox, no description", () => {
    const { container } = mount(() => <Checkbox label="Accept" />);
    expect(input(container).type).toBe("checkbox");
    expect(container.querySelector(".ds-checkbox__label")!.textContent).toBe("Accept");
    expect(container.querySelector(".ds-checkbox")!.className).toContain("ds-checkbox--md");
    expect(container.querySelector(".ds-checkbox__description")).toBeNull();
    expect(input(container).checked).toBe(false);
  });
  it("size sm", () => {
    const { container } = mount(() => <Checkbox label="x" size="sm" />);
    expect(container.querySelector(".ds-checkbox")!.className).toContain("ds-checkbox--sm");
  });
  it("uncontrolled toggle via control click, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="x" onChange={fn} />);
    await user.click(container.querySelector(".ds-checkbox__control")!); await settle();
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(input(container).checked).toBe(true);
    await user.click(container.querySelector(".ds-checkbox__control")!); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
  });
  it("label click toggles; space toggles when focused", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="Lbl" onChange={fn} />);
    await user.click(container.querySelector(".ds-checkbox__label")!); await settle();
    expect(fn).toHaveBeenLastCalledWith(true);
    const m = mount(() => <Checkbox label="K" onChange={fn} />);
    await m.user.tab();
    expect(document.activeElement).toBe(m.container.querySelector("input"));
    await m.user.keyboard(" "); await settle();
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(m.container.querySelector("input")!.checked).toBe(true);
  });
  it("defaultChecked shows indicator", async () => {
    const { container } = mount(() => <Checkbox label="x" defaultChecked />);
    expect(input(container).checked).toBe(true);
    expect(container.querySelector(".ds-checkbox__icon")).not.toBeNull();
    expect(container.querySelector(".ds-checkbox__icon")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("controlled follows prop", async () => {
    const [c, setC] = createSignal(false);
    const { container } = mount(() => <Checkbox label="x" checked={c()} />);
    expect(input(container).checked).toBe(false);
    expect(container.querySelector(".ds-checkbox__icon")).toBeNull();
    setC(true); await settle();
    expect(input(container).checked).toBe(true);
    expect(container.querySelector(".ds-checkbox__icon")).not.toBeNull();
  });
  it("indeterminate renders dash icon and indeterminate state", async () => {
    const { container } = mount(() => <Checkbox label="x" indeterminate />);
    await settle();
    expect(input(container).indeterminate).toBe(true);
    expect(container.querySelector(".ds-checkbox__icon")!.getAttribute("data-icon")).toBe("minus");
  });
  it("check icon path when checked and not indeterminate", () => {
    const { container } = mount(() => <Checkbox label="x" defaultChecked />);
    expect(container.querySelector(".ds-checkbox__icon")!.getAttribute("data-icon")).toBe("check");
  });
  it("renders description", () => {
    const { container } = mount(() => <Checkbox label="x" description="More info" />);
    expect(container.querySelector(".ds-checkbox__description")!.textContent).toBe("More info");
    expect(input(container).getAttribute("aria-describedby")).toContain(container.querySelector(".ds-checkbox__description")!.id);
  });
  it("disabled blocks interaction", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="x" disabled onChange={fn} />);
    await user.click(container.querySelector(".ds-checkbox__control")!); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(container).disabled).toBe(true);
  });
  it("required and invalid map to aria", () => {
    const { container } = mount(() => <Checkbox label="x" required invalid />);
    expect(input(container).required).toBe(true);
    expect(input(container).getAttribute("aria-invalid")).toBe("true");
    const m = mount(() => <Checkbox label="x" />);
    expect(m.container.querySelector("input")!.hasAttribute("aria-invalid")).toBe(false);
    expect(m.container.querySelector("input")!.required).toBe(false);
    expect(m.container.querySelector(".ds-checkbox")!.hasAttribute("data-invalid")).toBe(false);
    expect(container.querySelector(".ds-checkbox")!.hasAttribute("data-invalid")).toBe(true);
  });
  it("forwards name and value", () => {
    const { container } = mount(() => <Checkbox label="x" name="n" value="v" />);
    expect(input(container).name).toBe("n");
    expect(input(container).value).toBe("v");
  });
});

describe("Checkbox (native input)", () => {
  it("controlled without a parent update keeps the input unchecked", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="x" checked={false} onChange={fn} />);
    await user.click(container.querySelector(".ds-checkbox__label")!); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(input(container).checked).toBe(false);
    expect(container.querySelector(".ds-checkbox__control")!.hasAttribute("data-checked")).toBe(false);
  });
  it("indeterminate stays set after a click while the prop says so", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="x" indeterminate onChange={fn} />);
    await user.click(input(container)); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(input(container).indeterminate).toBe(true);
  });
  it("label is associated with the input, the control is hidden from AT", () => {
    const { container } = mount(() => <Checkbox label="Accept terms" />);
    expect(input(container).labels![0].textContent).toBe("Accept terms");
    expect(container.querySelector(".ds-checkbox__control")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("posts with its form", () => {
    const { container } = mount(() => <form><Checkbox label="x" name="terms" defaultChecked /></form>);
    expect(new FormData(container.querySelector("form")!).get("terms")).toBe("on");
  });
});

describe("Checkbox form reset", () => {
  it("returns to defaultChecked and reports it", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <form><Checkbox label="x" name="c" defaultChecked onChange={fn} /></form>);
    await user.click(input(container)); await settle();
    expect(input(container).checked).toBe(false);
    container.querySelector("form")!.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect(input(container).checked).toBe(true);
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(container.querySelector(".ds-checkbox__control")!.hasAttribute("data-checked")).toBe(true);
  });
  it("a controlled checkbox keeps its prop after a reset", async () => {
    const { container } = mount(() => <form><Checkbox label="x" checked /></form>);
    container.querySelector("form")!.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect(input(container).checked).toBe(true);
  });
  it("class and title go on the root", () => {
    const { container } = mount(() => <Checkbox label="Terms" class="mine" title="Required" />);
    const root = container.querySelector(".ds-checkbox")!;
    expect(root.classList.contains("mine")).toBe(true);
    expect(root.getAttribute("title")).toBe("Required");
  });
});
