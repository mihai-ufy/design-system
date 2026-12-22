import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { TextField } from "../packages/core/src/components/TextField";

const input = (c: HTMLElement) => c.querySelector("input")!;

describe("TextField", () => {
  it("label is associated with input; clicking it focuses the input", async () => {
    const { container, user } = mount(() => <TextField label="Email" />);
    const l = container.querySelector("label")!;
    expect(l.textContent).toBe("Email");
    expect(l.htmlFor).toBe(input(container).id);
    expect(input(container).id).toBeTruthy();
    await user.click(l);
    expect(document.activeElement).toBe(input(container));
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
  it("renders no label element when named by aria-label", () => {
    const { container } = mount(() => <TextField aria-label="Search" />);
    expect(container.querySelector("label")).toBeNull();
    expect(input(container).getAttribute("aria-label")).toBe("Search");
  });


  // Degenerate props fold into one table: each row is a value a JS caller can pass despite the types, and
  // what must happen instead of leaking it into an unstyled class, a blank description, or a broken reference.
  it.each<[string, () => JSX.Element, (c: HTMLElement) => void]>([
    ["unknown size reads as md", () => <TextField label="x" size={"xl" as never} />, (c) => {
      expect(c.querySelector(".ds-textfield")!.className).toBe("ds-field ds-textfield ds-textfield--md");
    }],
    ["blank or non-string label draws no label element", () => <TextField label={"  " as never} />, (c) => {
      expect(c.querySelector("label")).toBeNull();
      expect(input(c).id).toBeTruthy();
    }],
    ["non-string label draws no label element", () => <TextField label={42 as never} />, (c) => {
      expect(c.querySelector("label")).toBeNull();
    }],
    ["blank error draws the hint instead of a blank invalid description", () => <TextField label="x" hint="Help" error={"  " as never} />, (c) => {
      expect(c.querySelector(".ds-field__hint")!.textContent).toBe("Help");
      expect(c.querySelector(".ds-field__error")).toBeNull();
      expect(input(c).hasAttribute("aria-invalid")).toBe(false);
      expect(input(c).getAttribute("aria-describedby")).toBe(c.querySelector(".ds-field__hint")!.id);
    }],
    ["non-string error does not replace the hint", () => <TextField label="x" hint="Help" error={42 as never} />, (c) => {
      expect(c.querySelector(".ds-field__hint")!.textContent).toBe("Help");
      expect(input(c).hasAttribute("aria-invalid")).toBe(false);
    }],
    ["non-string hint draws no description", () => <TextField label="x" hint={5 as never} />, (c) => {
      expect(c.querySelector(".ds-field__hint")).toBeNull();
      expect(c.querySelector(".ds-field__error")).toBeNull();
      expect(input(c).hasAttribute("aria-describedby")).toBe(false);
    }],
    ["blank id falls back to a generated one, so for and describedby resolve", () => <TextField label="x" id={"" as never} hint="h" />, (c) => {
      expect(input(c).id).toBeTruthy();
      expect(c.querySelector("label")!.htmlFor).toBe(input(c).id);
      expect(input(c).getAttribute("aria-describedby")).toBe(`${input(c).id}-desc`);
      expect(c.querySelector(".ds-field__hint")!.id).toBe(`${input(c).id}-desc`);
    }],
    ["non-string id falls back to a generated one", () => <TextField label="x" id={42 as never} hint="h" />, (c) => {
      expect(input(c).id).toBeTruthy();
      expect(c.querySelector(".ds-field__hint")!.id).toBe(`${input(c).id}-desc`);
    }],
    ['disabled="false" does not disable', () => <TextField label="x" disabled={"false" as never} />, (c) => {
      expect(input(c).disabled).toBe(false);
      expect(c.querySelector(".ds-textfield__control--disabled")).toBeNull();
    }],
    ["non-boolean disabled does not disable", () => <TextField label="x" disabled={1 as never} />, (c) => {
      expect(input(c).disabled).toBe(false);
      expect(c.querySelector(".ds-textfield__control--disabled")).toBeNull();
    }],
    ["non-string class adds nothing", () => <TextField label="x" class={123 as never} />, (c) => {
      expect(c.querySelector(".ds-textfield")!.className).toBe("ds-field ds-textfield ds-textfield--md");
    }],
    ["blank aria-label draws no aria-label", () => <TextField aria-label={" " as never} />, (c) => {
      expect(input(c).hasAttribute("aria-label")).toBe(false);
    }],
    ["blank aria-labelledby draws no aria-labelledby", () => <TextField aria-labelledby={" " as never} />, (c) => {
      expect(input(c).hasAttribute("aria-labelledby")).toBe(false);
    }],
    ["blank affixes draw no affix span", () => <TextField label="x" prefix={"  " as never} suffix={"" as never} />, (c) => {
      expect(c.querySelector(".ds-textfield__affix")).toBeNull();
    }],
  ])("%s", (_name, ui, check) => {
    const { container } = mount(ui);
    check(container);
  });

  it("long label and hint break inside, and the control and affixes give up width in a narrow host", () => {
    useStyles("packages/core/src/components/TextField.css");
    const { container } = mount(() => <TextField label="Supercalifragilisticexpialidocious" hint="Supercalifragilisticexpialidocious" prefix="https://" suffix=".com" />);
    const root = container.querySelector(".ds-textfield")!;
    const control = container.querySelector(".ds-textfield__control")!;
    const affix = container.querySelector(".ds-textfield__affix")!;
    expect([getComputedStyle(root).minWidth, getComputedStyle(root).maxWidth]).toEqual(["0px", "100%"]);
    expect([getComputedStyle(control).minWidth, getComputedStyle(control).maxWidth]).toEqual(["0px", "100%"]);
    expect([getComputedStyle(container.querySelector(".ds-field__label")!).overflowWrap, getComputedStyle(container.querySelector(".ds-field__hint")!).overflowWrap]).toEqual(["anywhere", "anywhere"]);
    expect([getComputedStyle(affix).flexShrink, getComputedStyle(affix).minWidth, getComputedStyle(affix).overflow]).toEqual(["1", "0px", "hidden"]);
  });

  it("requires label unless aria-label or aria-labelledby is given (type-level)", () => {
    // @ts-expect-error neither label nor aria-label
    void (() => <TextField />);
    void (() => <TextField aria-labelledby="x" />);
  });
});
