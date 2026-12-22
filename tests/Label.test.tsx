import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Label } from "../packages/core/src/components/Label";

const el = (c: HTMLElement) => c.querySelector(".ds-label") as HTMLLabelElement;

describe("Label", () => {
  it.each([
    // One render table for the props: well-formed values land as written, degenerate ones (truthy strings,
    // blank or non-string `for`/`class`) draw nothing instead of leaking into the markup.
    { props: {}, forAttr: null, star: false, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { for: "a" }, forAttr: "a", star: false, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { required: true }, forAttr: null, star: true, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { disabled: true }, forAttr: null, star: false, disabledAttr: true, cls: "ds-label", extra: {} },
    { props: { class: "x", "data-a": "1", required: true, disabled: true }, forAttr: null, star: true, disabledAttr: true, cls: "ds-label x", extra: { "data-a": "1" } },
    { props: { required: "false" as never, disabled: "false" as never, for: "  " }, forAttr: null, star: false, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { for: "" }, forAttr: null, star: false, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { for: 42 as never, class: 123 as never }, forAttr: null, star: false, disabledAttr: false, cls: "ds-label", extra: {} },
    { props: { class: "  " }, forAttr: null, star: false, disabledAttr: false, cls: "ds-label", extra: {} },
  ])("props $props render for=$forAttr star=$star disabled=$disabledAttr class=$cls", ({ props, forAttr, star, disabledAttr, cls, extra }) => {
    const { container } = mount(() => <Label {...props}>Name</Label>);
    const e = el(container);
    expect(e.tagName).toBe("LABEL");
    expect(e.textContent).toBe(star ? "Name*" : "Name");
    expect(e.hasAttribute("for")).toBe(forAttr !== null);
    if (forAttr !== null) expect(e.getAttribute("for")).toBe(forAttr);
    expect(e.querySelector(".ds-label__required")).toBe(star ? e.querySelector(".ds-label__required") : null);
    if (star) expect(e.querySelector(".ds-label__required")!.getAttribute("aria-hidden")).toBe("true");
    expect(e.hasAttribute("data-disabled")).toBe(disabledAttr);
    expect(e.hasAttribute("required")).toBe(false);
    expect(e.hasAttribute("disabled")).toBe(false);
    expect(e.className).toBe(cls);
    for (const [k, v] of Object.entries(extra)) expect(e.getAttribute(k)).toBe(v);
  });

  it("`for` links to the control; clicking forwards a click to it", () => {
    const { container } = mount(() => <><Label for="a">Name</Label><input id="a" /></>);
    expect(el(container).htmlFor).toBe("a");
    const input = container.querySelector("input")!;
    let clicked = 0;
    input.addEventListener("click", () => clicked++);
    el(container).click();
    expect(clicked).toBe(1);
  });

  describe("wrapping its control", () => {
    it("puts a text control on its own full-width row under the text, after the required mark", () => {
      useStyles("packages/core/src/components/Label.css");
      for (const control of [<input class="ds-input" />, <textarea />, <select />]) {
        const { container } = mount(() => <Label required>Email{control}</Label>);
        const c = container.querySelector("input, textarea, select")!;
        const label = getComputedStyle(el(container));
        expect(label.display).toBe("flex");
        expect(label.flexWrap).toBe("wrap");
        expect(getComputedStyle(c).flexBasis).toBe("100%");
        expect(Number(getComputedStyle(c).order)).toBeGreaterThan(0);
      }
    });
    it("keeps a checkbox or radio inline next to its text", () => {
      useStyles("packages/core/src/components/Label.css");
      for (const type of ["checkbox", "radio"]) {
        const { container } = mount(() => <Label><input type={type} />Accept</Label>);
        const label = getComputedStyle(el(container));
        expect(label.display).toBe("inline-flex");
        expect(label.alignItems).toBe("center");
        expect(getComputedStyle(container.querySelector("input")!).flexBasis).not.toBe("100%");
      }
    });
    it("caps the label at its host and breaks long words (overflow-wrap, inherited by the anonymous text item)", () => {
      useStyles("packages/core/src/components/Label.css");
      const { container } = mount(() => <Label required>Supercalifragilisticexpialidocious</Label>);
      const cs = getComputedStyle(el(container));
      expect(cs.maxWidth).toBe("100%");
      expect(cs.minWidth).toBe("0px");
      expect(cs.overflowWrap).toBe("anywhere");
      // The required mark is its own flex item and must not shrink away when the text breaks.
      expect(getComputedStyle(el(container).querySelector(".ds-label__required")!).flexShrink).toBe("0");
    });
  });
});
