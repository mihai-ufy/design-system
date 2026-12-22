import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Skeleton, type SkeletonProps } from "../packages/core/src/components/Skeleton";

describe("Skeleton", () => {
  it.each<[string, SkeletonProps & { id?: string }, string, string, string]>([
    ["defaults (text, animated, no size)", {}, "ds-skeleton ds-skeleton--text", "", ""],
    ["rect with numbers (px)", { shape: "rect", width: 120, height: 40 }, "ds-skeleton ds-skeleton--rect", "120px", "40px"],
    ["circle with strings (as is)", { shape: "circle", width: "50%", height: "2rem" }, "ds-skeleton ds-skeleton--circle", "50%", "2rem"],
    ["static, zero width, class and an id", { shape: "text", static: true, width: 0, class: "mine", id: "x" }, "ds-skeleton ds-skeleton--text ds-skeleton--static mine", "0px", ""],
    // Degenerate shapes have no stylesheet rule, so they read as the default instead of an unstyled class.
    ["unknown shape", { shape: "blob" as SkeletonProps["shape"], width: 80 }, "ds-skeleton ds-skeleton--text", "80px", ""],
    // Non-finite or negative numbers would set "NaNpx"/"Infinitypx"/"-20px" custom properties whose
    // substitution invalidates width/height at computed-value time (a rect/circle draws 0px tall).
    ["NaN width, infinite height", { shape: "rect", width: NaN, height: Infinity }, "ds-skeleton ds-skeleton--rect", "", ""],
    ["negative sizes", { shape: "circle", width: -20, height: -1 }, "ds-skeleton ds-skeleton--circle", "", ""],
    // Blank or unusable strings invalidate the same way; a padded usable string is trimmed and kept.
    ["blank width, garbage height", { width: "   ", height: "abc" }, "ds-skeleton ds-skeleton--text", "", ""],
    ["padded percentage width", { width: " 60% " }, "ds-skeleton ds-skeleton--text", "60%", ""],
    // Only a real boolean turns the shimmer off, and a blank class adds nothing.
    ["non-boolean static", { static: "yes" as SkeletonProps["static"] }, "ds-skeleton ds-skeleton--text", "", ""],
    ["blank class", { class: "   " }, "ds-skeleton ds-skeleton--text", "", ""],
  ])("%s: an empty aria-hidden span with its shape's class and size variables; no other attributes", (_, props, cls, width, height) => {
    const { container } = mount(() => <Skeleton {...props} />);
    expect(container.children.length).toBe(1);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe("SPAN");
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toBe(cls);
    expect(el.style.getPropertyValue("--ds-skeleton-width")).toBe(width);
    expect(el.style.getPropertyValue("--ds-skeleton-height")).toBe(height);
    expect(el.textContent).toBe("");
    expect(el.hasAttribute("id")).toBe(false);
  });

  it("caps its width at its host and keeps a circle square without an explicit height", () => {
    useStyles("packages/core/src/components/Skeleton.css");
    const { container } = mount(() => <Skeleton shape="circle" width="50%" />);
    const el = container.firstElementChild as HTMLElement;
    expect(getComputedStyle(el).maxWidth).toBe("100%");
    expect(getComputedStyle(el).minWidth).toBe("0px");
    expect(getComputedStyle(el).aspectRatio).toBe("1 / 1");
  });
});
