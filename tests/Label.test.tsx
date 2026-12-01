import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Label } from "../src/components/Label";

const el = (c: HTMLElement) => c.querySelector(".ds-label") as HTMLLabelElement;
describe("Label", () => {
  it("renders a native label with children", () => {
    const { container } = mount(() => <Label>Email</Label>);
    expect(el(container).tagName).toBe("LABEL");
    expect(el(container).textContent).toBe("Email");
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
  it("required shows aria-hidden asterisk", () => {
    const { container } = mount(() => <Label required>Name</Label>);
    const s = container.querySelector(".ds-label__required")!;
    expect(s.textContent).toBe("*");
    expect(s.getAttribute("aria-hidden")).toBe("true");
  });
  it("no indicator by default", () => {
    const { container } = mount(() => <Label>Name</Label>);
    expect(container.querySelector(".ds-label__required")).toBeNull();
  });
  it("disabled sets data-disabled", () => {
    const { container } = mount(() => <Label disabled>Name</Label>);
    expect(el(container).hasAttribute("data-disabled")).toBe(true);
    const o = mount(() => <Label>Name</Label>);
    expect(el(o.container).hasAttribute("data-disabled")).toBe(false);
  });
  it("merges class and attributes; does not leak props", () => {
    const { container } = mount(() => <Label class="x" data-a="1" required disabled>N</Label>);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).classList.contains("ds-label")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("required")).toBe(false);
    expect(el(container).hasAttribute("disabled")).toBe(false);
  });
  it("exact class", () => {
    const { container } = mount(() => <Label>N</Label>);
    expect(el(container).className.trim()).toBe("ds-label");
  });
});
