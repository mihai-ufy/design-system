import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { TextField } from "../src/components/TextField";

const input = (c: HTMLElement) => c.querySelector("input")!;

describe("TextField", () => {
  it("label is associated with input", () => {
    const { container } = mount(() => <TextField label="Email" />);
    const l = container.querySelector("label")!;
    expect(l.textContent).toBe("Email");
    expect(l.htmlFor).toBe(input(container).id);
    expect(input(container).id).toBeTruthy();
  });
  it("defaults: md size, no aria-invalid/describedby", () => {
    const { container } = mount(() => <TextField label="x" />);
    expect(container.querySelector(".ds-textfield")!.className).toContain("ds-textfield--md");
    expect(input(container).hasAttribute("aria-invalid")).toBe(false);
    expect(input(container).hasAttribute("aria-describedby")).toBe(false);
    expect(container.querySelector(".ds-field__hint")).toBeNull();
    expect(container.querySelector(".ds-field__error")).toBeNull();
    expect(container.querySelector(".ds-textfield__control--invalid")).toBeNull();
    expect(container.querySelector(".ds-textfield__control--disabled")).toBeNull();
    expect(container.querySelector(".ds-textfield__affix")).toBeNull();
    expect(input(container).className).toContain("ds-input");
    expect(container.querySelector(".ds-textfield")!.className.trim()).toBe("ds-field ds-textfield ds-textfield--md");
  });
  it("does not leak component props to the DOM", () => {
    const { container } = mount(() => <TextField label="L" hint="h" error="e" size="lg" prefix="p" suffix="s" />);
    const i = input(container);
    for (const a of ["label", "hint", "error", "size", "prefix", "suffix"]) expect(i.hasAttribute(a)).toBe(false);
    expect(i.className).toBe("ds-input ds-textfield__input");
  });
  it("size and class and custom id", () => {
    const { container } = mount(() => <TextField label="x" size="lg" class="zz" id="my" />);
    const c = container.querySelector(".ds-textfield")!.className;
    expect(c).toContain("ds-textfield--lg");
    expect(c).toContain("zz");
    expect(input(container).id).toBe("my");
    expect(container.querySelector("label")!.htmlFor).toBe("my");
  });
  it("hint is linked via aria-describedby", () => {
    const { container } = mount(() => <TextField label="x" hint="Helpful" />);
    const h = container.querySelector(".ds-field__hint")!;
    expect(h.textContent).toBe("Helpful");
    expect(input(container).getAttribute("aria-describedby")).toBe(h.id);
    expect(input(container).hasAttribute("aria-invalid")).toBe(false);
  });
  it("error shows invalid state and overrides hint", () => {
    const { container } = mount(() => <TextField label="x" hint="Helpful" error="Required" id="f" />);
    const e = container.querySelector(".ds-field__error")!;
    expect(e.textContent).toBe("Required");
    expect(e.id).toBe("f-desc");
    expect(container.querySelector(".ds-field__hint")).toBeNull();
    expect(input(container).getAttribute("aria-invalid")).toBe("true");
    expect(input(container).getAttribute("aria-describedby")).toBe("f-desc");
    expect(container.querySelector(".ds-textfield__control--invalid")).not.toBeNull();
  });
  it("typing fires onInput/onChange and updates value", async () => {
    const onInput = vi.fn(); const onChange = vi.fn();
    const { container, user } = mount(() => <TextField label="x" onInput={onInput} onChange={onChange} />);
    await user.type(input(container), "abc");
    expect(input(container).value).toBe("abc");
    expect(onInput).toHaveBeenCalledTimes(3);
    await user.tab();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("passes through placeholder, type, name, value, required, readonly", () => {
    const { container } = mount(() => <TextField label="x" placeholder="p" type="email" name="em" value="a@b.c" required readOnly />);
    const i = input(container);
    expect(i.placeholder).toBe("p");
    expect(i.type).toBe("email");
    expect(i.name).toBe("em");
    expect(i.value).toBe("a@b.c");
    expect(i.required).toBe(true);
    expect(i.readOnly).toBe(true);
  });
  it("disabled blocks typing and marks control", async () => {
    const { container, user } = mount(() => <TextField label="x" disabled />);
    await user.type(input(container), "abc");
    expect(input(container).value).toBe("");
    expect(input(container).disabled).toBe(true);
    expect(container.querySelector(".ds-textfield__control--disabled")).not.toBeNull();
  });
  it("prefix and suffix render around input", () => {
    const { container } = mount(() => <TextField label="x" prefix={<b data-t="p" />} suffix={<b data-t="s" />} />);
    const kids = Array.from(container.querySelector(".ds-textfield__control")!.children);
    expect(kids.map((k) => k.tagName)).toEqual(["SPAN", "INPUT", "SPAN"]);
    expect(kids[0].className).toBe("ds-textfield__affix");
    expect(kids[0].querySelector("[data-t=p]")).not.toBeNull();
    expect(kids[2].querySelector("[data-t=s]")).not.toBeNull();
  });
  it("clicking label focuses input", async () => {
    const { container, user } = mount(() => <TextField label="Lbl" />);
    await user.click(container.querySelector("label")!);
    expect(document.activeElement).toBe(input(container));
  });

  it("renders no label element when named by aria-label", () => {
    const { container } = mount(() => <TextField aria-label="Search" />);
    expect(container.querySelector("label")).toBeNull();
    expect(input(container).getAttribute("aria-label")).toBe("Search");
  });

  it("requires label unless aria-label or aria-labelledby is given (type-level)", () => {
    // @ts-expect-error neither label nor aria-label
    void (() => <TextField />);
    void (() => <TextField aria-labelledby="x" />);
  });
});
