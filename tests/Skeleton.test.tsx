import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Skeleton, type SkeletonProps } from "../src/components/Skeleton";

describe("Skeleton", () => {
  it.each<[string, SkeletonProps & { id?: string }, string, string, string]>([
    ["defaults (text, animated, no size)", {}, "ds-skeleton ds-skeleton--text", "", ""],
    ["rect with numbers (px)", { shape: "rect", width: 120, height: 40 }, "ds-skeleton ds-skeleton--rect", "120px", "40px"],
    ["circle with strings (as is)", { shape: "circle", width: "50%", height: "2rem" }, "ds-skeleton ds-skeleton--circle", "50%", "2rem"],
    ["static, zero width, class and an id", { shape: "text", static: true, width: 0, class: "mine", id: "x" }, "ds-skeleton ds-skeleton--text ds-skeleton--static mine", "0px", ""],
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
});
