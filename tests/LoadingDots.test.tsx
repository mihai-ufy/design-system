import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { LoadingDots, type LoadingDotsProps } from "../packages/core/src/components/LoadingDots";

const el = (c: HTMLElement) => c.querySelector(".ds-loading-dots")!;
describe("LoadingDots", () => {
  // One table for sizes, names and degenerate inputs: an unknown size has no stylesheet rule, a blank or
  // non-string label would announce an empty status, and a direct aria-label used to be silently dropped.
  it.each<[LoadingDotsProps, string, string]>([
    [{}, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ size: "sm" }, "ds-loading-dots ds-loading-dots--sm", "Loading"],
    [{ size: "lg" }, "ds-loading-dots ds-loading-dots--lg", "Loading"],
    [{ size: "xl" as LoadingDotsProps["size"] }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ size: "SM" as LoadingDotsProps["size"] }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ size: "" as LoadingDotsProps["size"] }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ size: 42 as never }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ label: "Thinking" }, "ds-loading-dots ds-loading-dots--md", "Thinking"],
    [{ label: "" }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ label: "   " }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ label: 42 as never }, "ds-loading-dots ds-loading-dots--md", "Loading"],
    [{ "aria-label": "Fetching" }, "ds-loading-dots ds-loading-dots--md", "Fetching"],
    [{ label: "   ", "aria-label": "Direct" }, "ds-loading-dots ds-loading-dots--md", "Direct"],
    [{ label: "Named", "aria-label": "Direct" }, "ds-loading-dots ds-loading-dots--md", "Named"],
  ])("renders %j as a labelled status with class %s", (props, cls, label) => {
    const { container } = mount(() => <LoadingDots {...props} />);
    const e = el(container);
    expect(e.className.trim()).toBe(cls);
    expect(e.getAttribute("role")).toBe("status");
    expect(e.getAttribute("aria-label")).toBe(label);
    const dots = container.querySelectorAll(".ds-loading-dots__dot");
    expect(dots.length).toBe(3);
    dots.forEach((x) => expect(x.getAttribute("aria-hidden")).toBe("true"));
    expect(e.hasAttribute("size")).toBe(false);
    expect(e.hasAttribute("label")).toBe(false);
  });
  it("custom label and class, forwards attributes but not its own props; role and aria-label stay its own, children are ignored, and dots shrink inside a capped host", () => {
    useStyles("packages/core/src/components/LoadingDots.css");
    const e = el(mount(() => <LoadingDots size="sm" label="Thinking" class="c" data-z="1" role="alert" aria-label="Saving">text</LoadingDots>).container);
    expect(e.className.trim()).toBe("ds-loading-dots ds-loading-dots--sm c");
    expect(e.getAttribute("data-z")).toBe("1");
    expect(e.hasAttribute("size")).toBe(false);
    expect(e.hasAttribute("label")).toBe(false);
    expect(e.getAttribute("aria-label")).toBe("Thinking");
    expect(e.getAttribute("role")).toBe("status");
    expect(e.textContent).toBe("");
    expect(e.querySelectorAll(".ds-loading-dots__dot").length).toBe(3);
    // A capped host shrinks the row (max-width + shrinkable, square dots) instead of overflowing it.
    const cs = getComputedStyle(e);
    expect(cs.boxSizing).toBe("border-box");
    expect(cs.minWidth).toBe("0px");
    expect(cs.maxWidth).toBe("100%");
    const dot = getComputedStyle(e.querySelector(".ds-loading-dots__dot")!);
    expect(dot.flexShrink).toBe("1");
    expect(dot.minWidth).toBe("0px");
    expect(dot.aspectRatio).toBe("1 / 1");
  });
});
