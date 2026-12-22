import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { AspectRatio } from "../packages/core/src/components/AspectRatio";

const el = (c: HTMLElement) => c.querySelector(".ds-aspect-ratio") as HTMLElement;
describe("AspectRatio", () => {
  it("defaults to ratio 1", () => {
    const { container } = mount(() => <AspectRatio />);
    expect(el(container).style.getPropertyValue("--ds-aspect-ratio")).toBe("1");
  });
  it("applies a custom ratio", () => {
    const { container } = mount(() => <AspectRatio ratio={16 / 9} />);
    expect(Number(el(container).style.getPropertyValue("--ds-aspect-ratio"))).toBeCloseTo(16 / 9);
  });
  // 0, negative, NaN and infinities used to leak as `--ds-aspect-ratio: 0`/`NaN`/`Infinity`, which the
  // browser drops, collapsing the box to its content height; non-numbers read as 1 too, and extremes clamp.
  it.each([[0, "1"], [-2, "1"], [NaN, "1"], [Infinity, "1"], [-Infinity, "1"], ["16/9", "1"], ["1.5", "1"], [null, "1"], [100, "16"], [0.001, "0.0625"]])(
    "ratio %s reads as %s",
    (input, expected) => {
      const { container } = mount(() => <AspectRatio ratio={input as number} />);
      expect(el(container).style.getPropertyValue("--ds-aspect-ratio")).toBe(expected);
    },
  );
  it("class has no trailing space", () => {
    expect(el(mount(() => <AspectRatio />).container).className).toBe("ds-aspect-ratio");
  });
  it("renders children", () => {
    const { container } = mount(() => <AspectRatio><img alt="x" /></AspectRatio>);
    expect(el(container).querySelector("img")).not.toBeNull();
  });
  it("merges class and attributes without leaking ratio", () => {
    const { container } = mount(() => <AspectRatio ratio={2} class="x" data-a="1" />);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("ratio")).toBe(false);
  });
  it("preserves user style, in object or string form, and ratio wins over a user variable", () => {
    const { container } = mount(() => <AspectRatio ratio={2} style={{ width: "50px" }} />);
    expect(el(container).style.width).toBe("50px");
    expect(el(container).style.getPropertyValue("--ds-aspect-ratio")).toBe("2");
    // A string style used to be dropped outright.
    const str = mount(() => <AspectRatio ratio={2} style={"width: 50px" as never} />);
    expect(el(str.container).style.width).toBe("50px");
    expect(el(str.container).style.getPropertyValue("--ds-aspect-ratio")).toBe("2");
    const overridden = mount(() => <AspectRatio ratio={2} style={{ "--ds-aspect-ratio": "99" }} />);
    expect(el(overridden.container).style.getPropertyValue("--ds-aspect-ratio")).toBe("2");
  });
});
