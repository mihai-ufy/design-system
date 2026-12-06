import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { LoadingDots } from "../src/components/LoadingDots";

const el = (c: HTMLElement) => c.querySelector(".ds-loading-dots")!;
describe("LoadingDots", () => {
  it.each([[undefined, "md"], ["sm", "sm"], ["lg", "lg"]] as const)("size %s: exact class, status role, default label, three hidden dots", (size, cls) => {
    const { container } = mount(() => <LoadingDots size={size} />);
    expect(el(container).className.trim()).toBe(`ds-loading-dots ds-loading-dots--${cls}`);
    expect(el(container).getAttribute("role")).toBe("status");
    expect(el(container).getAttribute("aria-label")).toBe("Loading");
    const dots = container.querySelectorAll(".ds-loading-dots__dot");
    expect(dots.length).toBe(3);
    dots.forEach((x) => expect(x.getAttribute("aria-hidden")).toBe("true"));
  });
  it("custom label and class, forwards attributes but not its own props; role and aria-label stay its own, children are ignored", () => {
    const e = el(mount(() => <LoadingDots size="sm" label="Thinking" class="c" data-z="1" role="alert" aria-label="Saving">text</LoadingDots>).container);
    expect(e.className.trim()).toBe("ds-loading-dots ds-loading-dots--sm c");
    expect(e.getAttribute("data-z")).toBe("1");
    expect(e.hasAttribute("size")).toBe(false);
    expect(e.hasAttribute("label")).toBe(false);
    expect(e.getAttribute("aria-label")).toBe("Thinking");
    expect(e.getAttribute("role")).toBe("status");
    expect(e.textContent).toBe("");
    expect(e.querySelectorAll(".ds-loading-dots__dot").length).toBe(3);
  });
});
