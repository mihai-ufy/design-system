import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Text } from "../packages/core/src/components/Text";

describe("Text", () => {
  it("renders a p with default classes", () => {
    const { container } = mount(() => <Text>Hello</Text>);
    const el = container.firstElementChild!;
    expect(el.tagName).toBe("P");
    expect(el.textContent).toBe("Hello");
    expect(el.className).toContain("ds-text--md");
    expect(el.className).toContain("ds-text--regular");
    expect(el.className).toContain("ds-text--default");
    expect(el.className).not.toContain("truncate");
    expect(el.className).not.toContain("mono");
    expect(el.className.trim()).toBe("ds-text ds-text--md ds-text--regular ds-text--default");
    expect(el.className).toBe(el.className.trim());
    expect(el.className).not.toContain("undefined");
  });
  it.each(["span", "div", "h1", "h2", "h3", "h4", "h5", "h6", "label", "strong", "em"] as const)("as=%s", (as) => {
    const { container } = mount(() => <Text as={as}>x</Text>);
    expect(container.firstElementChild!.tagName).toBe(as.toUpperCase());
  });
  it("unknown, empty, non-string or missing `as` reads as a p instead of rendering another element or nothing", () => {
    for (const as of ["script", "h7", "marquee", "", "P", 42, null, undefined] as const) {
      const { container } = mount(() => <Text as={as as never}>x</Text>);
      expect(container.firstElementChild!.tagName).toBe("P");
      expect(container.firstElementChild!.textContent).toBe("x");
    }
  });
  it("applies size/weight/color, and degenerate ones read as the defaults", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text size="xl" weight="semibold" color="danger">x</Text>);
    const c = container.firstElementChild!.className;
    expect(c).toContain("ds-text--xl");
    expect(c).toContain("ds-text--semibold");
    expect(c).toContain("ds-text--danger");
    expect(c).not.toContain("ds-text--md");
    // Unknown, empty, cased or non-string values draw no unstyled class: the defaults' declarations apply.
    for (const props of [{ size: "huge" }, { size: "XL" }, { size: 42 }, { size: "" }, { weight: "black" }, { weight: 700 }, { color: "neon" }, { color: "DEFAULT" }, { color: null }] as const) {
      const { container: d } = mount(() => <Text {...props as never}>x</Text>);
      const el = d.firstElementChild!;
      expect(el.className.trim()).toBe("ds-text ds-text--md ds-text--regular ds-text--default");
      expect(getComputedStyle(el).fontSize).toBe("15px"); // 0.9375rem, --ds-text-md
      expect(getComputedStyle(el).fontWeight).toBe("400");
    }
  });
  it("truncate and mono flags", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text truncate mono>x</Text>);
    const c = container.firstElementChild!.className;
    expect(c).toContain("ds-text--truncate");
    expect(c).toContain("ds-text--mono");
    // inline-block, so overflow and the ellipsis also apply when the element is inline (as="span").
    const cs = getComputedStyle(container.firstElementChild!);
    expect(cs.display).toBe("inline-block");
    expect(cs.maxWidth).toBe("100%");
    expect(cs.overflow).toBe("hidden");
    expect(cs.whiteSpace).toBe("nowrap");
    expect(cs.textOverflow).toBe("ellipsis");
    // Only boolean true counts: a truthy string or number (including "false") draws neither class.
    for (const props of [{ truncate: "yes" }, { truncate: "false" }, { truncate: 1 }, { mono: 1 }, { mono: "true" }] as const) {
      const { container: d } = mount(() => <Text {...props as never}>x</Text>);
      expect(d.firstElementChild!.className).not.toContain("ds-text--truncate");
      expect(d.firstElementChild!.className).not.toContain("ds-text--mono");
    }
  });
  it("long words break and the text can give up width as a flex or grid item", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text>x</Text>);
    const cs = getComputedStyle(container.firstElementChild!);
    expect(cs.overflowWrap).toBe("anywhere");
    expect(cs.minWidth).toBe("0px");
  });
  it("lines clamps to that many lines and keeps the caller's style", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <>
      <Text lines={2} style={{ color: "red" }}>a</Text>
      <Text lines={3} style="color: blue">b</Text>
      <Text>c</Text>
    </>);
    const [a, b, c] = container.children as unknown as HTMLElement[];
    expect(a.className).toContain("ds-text--clamp");
    expect(a.style.getPropertyValue("--ds-text-lines")).toBe("2");
    expect(a.style.color).toBe("red");
    expect(b.style.getPropertyValue("--ds-text-lines")).toBe("3");
    expect(b.style.color).toBe("blue");
    expect(getComputedStyle(a).overflow).toBe("hidden");
    expect(c.className).not.toContain("ds-text--clamp");
    expect(c.hasAttribute("style")).toBe(false);
    expect(a.hasAttribute("lines")).toBe(false);
    // Degenerate counts clamp nothing (no class, no --ds-text-lines, caller's style kept), fractions round
    // down, and truncate wins over lines instead of landing both classes together.
    const { container: degenerate } = mount(() => <>
      <Text lines={Infinity} style="color: green">a</Text>
      <Text lines={-1}>b</Text>
      <Text lines={2.7}>c</Text>
      <Text lines={2} truncate>d</Text>
      <Text lines={NaN}>e</Text>
    </>);
    const [inf, neg, frac, both, nan] = degenerate.children as unknown as HTMLElement[];
    expect(inf.className).not.toContain("ds-text--clamp");
    expect(inf.style.color).toBe("green");
    expect(inf.style.getPropertyValue("--ds-text-lines")).toBe("");
    for (const el of [neg, nan]) {
      expect(el.className).not.toContain("ds-text--clamp");
      expect(el.hasAttribute("style")).toBe(false);
    }
    expect(frac.className).toContain("ds-text--clamp");
    expect(frac.style.getPropertyValue("--ds-text-lines")).toBe("2");
    expect(both.className).toContain("ds-text--truncate");
    expect(both.className).not.toContain("ds-text--clamp");
    expect(both.hasAttribute("style")).toBe(false);
    const stringTruncate = mount(() => <Text lines={2} truncate={"false" as never}>x</Text>);
    expect(stringTruncate.container.firstElementChild!.className).toContain("ds-text--clamp");
    expect(stringTruncate.container.firstElementChild!.className).not.toContain("ds-text--truncate");
  });
  it("merges custom class and forwards attributes without leaking props", () => {
    const { container } = mount(() => <Text class="extra" id="a" data-x="1" aria-label="L">x</Text>);
    const el = container.firstElementChild!;
    expect(el.className).toContain("extra");
    expect(el.className).toContain("ds-text");
    expect(el.id).toBe("a");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(el.getAttribute("aria-label")).toBe("L");
    expect(el.hasAttribute("size")).toBe(false);
    expect(el.hasAttribute("as")).toBe(false);
    expect(el.hasAttribute("truncate")).toBe(false);
  });
  it("renders element children", () => {
    const { container } = mount(() => <Text><b>bold</b></Text>);
    expect(container.querySelector("b")!.textContent).toBe("bold");
  });
  it("does not leak own props as attributes and has exact default class", () => {
    const { container } = mount(() => <Text as="span" size="sm" weight="medium" color="muted" truncate mono class="k">x</Text>);
    const el = container.firstElementChild!;
    expect([...el.attributes].map((a) => a.name)).toEqual(["class"]);
  });
});

describe("Text headings", () => {
  it.each([
    ["h1", "2xl", "32px"], ["h2", "xl", "24px"], ["h3", "lg", "20px"],
    ["h4", "md", "15px"], ["h5", "sm", "13px"], ["h6", "xs", "12px"],
  ] as const)("bare %s takes its scale size, bold display face and no weight class", (as, size, fontSize) => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text as={as}>x</Text>);
    const el = container.firstElementChild!;
    expect(el.tagName).toBe(as.toUpperCase());
    expect(el.className.trim()).toBe(`ds-text ds-text--${size} ds-text--heading ds-text--default`);
    const cs = getComputedStyle(el);
    expect(cs.fontSize).toBe(fontSize);
    expect(cs.fontWeight).toBe("700");
    expect(cs.fontFamily).toContain("General Sans");
  });
  it("an explicit size or weight wins over the heading scale", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text as="h1" size="sm" weight="regular">x</Text>);
    const el = container.firstElementChild!;
    expect(el.className.trim()).toBe("ds-text ds-text--sm ds-text--heading ds-text--regular ds-text--default");
    expect(getComputedStyle(el).fontSize).toBe("13px");
    expect(getComputedStyle(el).fontWeight).toBe("400");
  });
  it("degenerate size/weight on a heading read as the heading scale, not the body defaults", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text as="h2" size={"huge" as never} weight={"black" as never}>x</Text>);
    const el = container.firstElementChild!;
    expect(el.className.trim()).toBe("ds-text ds-text--xl ds-text--heading ds-text--default");
    expect(getComputedStyle(el).fontSize).toBe("24px");
    expect(getComputedStyle(el).fontWeight).toBe("700");
    const { container: numeric } = mount(() => <Text as="h3" size={42 as never}>x</Text>);
    expect(numeric.firstElementChild!.className).toContain("ds-text--lg");
  });
  it("size 2xl is available on non-headings too, without the heading class", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => <Text size="2xl">x</Text>);
    const el = container.firstElementChild!;
    expect(el.className.trim()).toBe("ds-text ds-text--2xl ds-text--regular ds-text--default");
    expect(getComputedStyle(el).fontSize).toBe("32px");
  });
});

describe("Text class", () => {
  it("size and weight \"inherit\" set no token class and keep the surrounding size, line height and weight", () => {
    useStyles("packages/core/src/components/Text.css");
    const { container } = mount(() => (
      <h2 style={{ "font-size": "22px", "line-height": "30px", "font-weight": "600" }}>
        Title <Text as="span" size="inherit" weight="inherit" color="muted">muted</Text>
      </h2>
    ));
    const el = container.querySelector(".ds-text")!;
    expect(el.className.trim()).toBe("ds-text ds-text--size-inherit ds-text--weight-inherit ds-text--muted");
    const cs = getComputedStyle(el);
    expect(cs.fontSize).toBe("22px");
    expect(cs.lineHeight).toBe("30px");
    expect(cs.fontWeight).toBe("600");
  });
  it("text colors use the --ds-*-text tokens, primary included", () => {
    useStyles("packages/core/src/components/Text.css");
    const color = (c: "primary" | "danger" | "success" | "warning") => getComputedStyle(mount(() => <Text color={c}>x</Text>).container.firstElementChild!).color;
    expect(color("primary")).toBe("rgb(79, 70, 229)"); // --ds-primary-strong: --ds-primary is 4.28:1 on the light background
    expect(color("danger")).toBe("rgb(185, 28, 28)");
    expect(color("success")).toBe("rgb(4, 120, 87)");
    expect(color("warning")).toBe("rgb(180, 83, 9)");
  });
});
