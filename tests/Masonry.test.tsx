import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Masonry } from "../packages/core/src/components/Masonry";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-masonry");

describe("Masonry", () => {
  it("renders a div with its children in DOM order and forwards attributes", () => {
    const { container } = mount(() => (
      <Masonry id="wall" data-x="1"><p>First</p><p>Second</p></Masonry>
    ));
    const el = root(container)!;
    expect(el.tagName).toBe("DIV");
    expect(el.className).toBe("ds-masonry");
    expect(el.getAttribute("id")).toBe("wall");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(el.textContent).toBe("FirstSecond");
    expect(el.style.getPropertyValue("--ds-masonry-gap")).toBe("12px");
    expect(el.style.getPropertyValue("--ds-masonry-cols-xs")).toBe("");
    expect(el.dataset.colsXs).toBeUndefined();
  });

  it("sets a breakpoint variable only for a whole count in 1..12, with cols as the xs base", () => {
    const el = root(mount(() => <Masonry cols={3} md={4}><p>A</p></Masonry>).container)!;
    expect(el.style.getPropertyValue("--ds-masonry-cols-xs")).toBe("3");
    expect(el.style.getPropertyValue("--ds-masonry-cols-md")).toBe("4");
    expect(el.style.getPropertyValue("--ds-masonry-cols-sm")).toBe("");
    expect(el.dataset.colsXs).toBe("3");
    expect(el.dataset.colsMd).toBe("4");
    const xsWins = root(mount(() => <Masonry cols={3} xs={2}><p>A</p></Masonry>).container)!;
    expect(xsWins.style.getPropertyValue("--ds-masonry-cols-xs")).toBe("2");
  });

  it("degenerate counts leave their level unset instead of clamping", () => {
    for (const bad of [0, 13, 2.5, "3", Number.NaN] as const) {
      const el = root(mount(() => <Masonry xs={bad as never} sm={bad as never} md={bad as never} lg={bad as never} xl={bad as never} cols={bad as never}><p>A</p></Masonry>).container)!;
      for (const key of ["xs", "sm", "md", "lg", "xl"])
        expect(el.style.getPropertyValue(`--ds-masonry-cols-${key}`)).toBe("");
    }
    const edge = root(mount(() => <Masonry xs={1} xl={12}><p>A</p></Masonry>).container)!;
    expect(edge.style.getPropertyValue("--ds-masonry-cols-xs")).toBe("1");
    expect(edge.style.getPropertyValue("--ds-masonry-cols-xl")).toBe("12");
  });

  it("spacing defaults to 12px, floors and clamps to 0..48, and non-numbers read as the default", () => {
    const gapOf = (spacing: unknown) => root(mount(() => <Masonry spacing={spacing as never}><p>A</p></Masonry>).container)!.style.getPropertyValue("--ds-masonry-gap");
    expect(gapOf(undefined)).toBe("12px");
    expect(gapOf(24)).toBe("24px");
    expect(gapOf(24.9)).toBe("24px");
    expect(gapOf(99)).toBe("48px");
    expect(gapOf(-4)).toBe("0px");
    expect(gapOf("24")).toBe("12px");
    expect(gapOf(Number.NaN)).toBe("12px");
  });

  it("keeps a caller's string style and lets the masonry variables win", () => {
    const el = root(mount(() => <Masonry style="color: red; --ds-masonry-gap: 99px"><p>A</p></Masonry>).container)!;
    expect(el.style.color).toBe("red");
    expect(el.style.getPropertyValue("--ds-masonry-gap")).toBe("12px");
  });

  it("draws nothing for blank or empty children, and a bad class draws nothing extra", () => {
    expect(root(mount(() => <Masonry />).container)).toBeNull();
    expect(root(mount(() => <Masonry>{"  "}</Masonry>).container)).toBeNull();
    expect(root(mount(() => <Masonry class={123 as never}><p>A</p></Masonry>).container)!.className).toBe("ds-masonry");
    expect(root(mount(() => <Masonry class="wide"><p>A</p></Masonry>).container)!.className).toBe("ds-masonry wide");
  });

  it("applies the columns layout from the stylesheet", () => {
    useStyles("packages/core/src/components/Masonry.css");
    const el = root(mount(() => <Masonry><p>A</p><p>B</p></Masonry>).container)!;
    expect(getComputedStyle(el).columnGap).toBe("12px");
    const child = el.children[0] as HTMLElement;
    expect(getComputedStyle(child).display).toBe("inline-block");
    expect(getComputedStyle(child).breakInside).toBe("avoid");
  });
});
