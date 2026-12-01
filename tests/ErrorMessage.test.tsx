import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { ErrorMessage } from "../src/components/ErrorMessage";

const p = (c: HTMLElement) => c.querySelector("p")!;
describe("ErrorMessage", () => {
  it("renders alert with text", () => {
    const { container } = mount(() => <ErrorMessage>Required</ErrorMessage>);
    expect(p(container).getAttribute("role")).toBe("alert");
    expect(p(container).textContent).toBe("Required");
  });
  it("icon is aria-hidden", () => {
    const { container } = mount(() => <ErrorMessage>x</ErrorMessage>);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("size defaults to sm; md applies", () => {
    expect(p(mount(() => <ErrorMessage>x</ErrorMessage>).container).className).toContain("ds-error-message--sm");
    expect(p(mount(() => <ErrorMessage size="md">x</ErrorMessage>).container).classList.contains("ds-error-message--md")).toBe(true);
  });
  it("id works for aria-describedby linking; class merges", () => {
    const { container } = mount(() => (
      <div><input aria-describedby="err" /><ErrorMessage id="err" class="c">Bad</ErrorMessage></div>
    ));
    const input = container.querySelector("input")!;
    expect(document.getElementById(input.getAttribute("aria-describedby")!)!.textContent).toBe("Bad");
    expect(p(container).classList.contains("c")).toBe(true);
  });
  it("exact class and size not leaked", () => {
    const e = p(mount(() => <ErrorMessage size="md">x</ErrorMessage>).container);
    expect(e.className.trim()).toBe("ds-error-message ds-error-message--md");
    expect(e.hasAttribute("size")).toBe(false);
    expect(p(mount(() => <ErrorMessage>x</ErrorMessage>).container).className.trim()).toBe("ds-error-message ds-error-message--sm");
  });
});
