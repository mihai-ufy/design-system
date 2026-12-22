import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Phone } from "../packages/core/src/components/Phone";

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("Phone", () => {
  it("renders children in a scrolling screen under a decorative notch, 240px wide by default at 9:19, shrinking to fit", () => {
    useStyles("packages/core/src/components/Phone.css");
    const { container } = mount(() => <Phone><span class="kid" /></Phone>);
    const r = root(container);
    expect(container.querySelector(".ds-phone__screen .kid")).not.toBeNull();
    expect(container.querySelector(".ds-phone__notch")!.getAttribute("aria-hidden")).toBe("true");
    expect(r.style.getPropertyValue("--ds-phone-width")).toBe("240px");
    expect(r.className).toBe("ds-phone");
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "style"]);
    expect(getComputedStyle(r).aspectRatio).toBe("9 / 19");
    expect(getComputedStyle(r).maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-phone__screen")!).overflow).toBe("auto");
    // The screen's 23px radius runs concentric with the frame's 32px (8px padding + 1px border in between),
    // and a long word breaks inside the screen instead of scrolling it sideways.
    expect(getComputedStyle(container.querySelector(".ds-phone__screen")!).borderTopLeftRadius).toBe("23px");
    expect(getComputedStyle(container.querySelector(".ds-phone__screen")!).overflowWrap).toBe("anywhere");
  });
  // Degenerate widths fold into the forwarding table: non-finite, non-positive and non-number widths read as
  // 240, below 120 clamps up and above 480 clamps down, and a string style keeps its own rules while `width`
  // still wins over a `--ds-phone-width` in it.
  it.each([
    { width: undefined, px: "240px" },
    { width: 300, px: "300px" },
    { width: Number.NaN, px: "240px" },
    { width: Infinity, px: "240px" },
    { width: 0, px: "240px" },
    { width: -10, px: "240px" },
    { width: "300" as unknown as number, px: "240px" },
    { width: 20, px: "120px" },
    { width: 9999, px: "480px" },
    { width: 240, px: "240px", style: "margin: 2px; --ds-phone-width: 999px", stringStyle: true },
  ])(
    "width $width: --ds-phone-width is $px next to an object style; merges class, forwards other attributes, none of its own props",
    ({ width, px, style, stringStyle }) => {
      const { container } = mount(() => (
        <Phone width={width} class="c" id="p" role="figure" aria-label="Inbox preview"
          style={stringStyle ? (style as string) : { margin: "2px" }}>kid</Phone>
      ));
      const r = root(container);
      expect(r.style.getPropertyValue("--ds-phone-width")).toBe(px);
      if (stringStyle) {
        expect(r.getAttribute("style")).toContain("margin: 2px");
        expect(r.getAttribute("style")).not.toContain("999px");
      } else {
        expect(r.style.margin).toBe("2px");
      }
      expect(r.className).toBe("ds-phone c");
      expect(r.id).toBe("p");
      expect(r.getAttribute("role")).toBe("figure");
      expect(r.getAttribute("aria-label")).toBe("Inbox preview");
      expect([...r.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "id", "role", "style"]);
      expect(r.querySelector(".ds-phone__screen")!.textContent).toBe("kid");
    },
  );
});
