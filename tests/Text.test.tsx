import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Text } from "../src/components/Text";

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
  });
  it.each(["span", "div", "h1", "h2", "h3", "h4", "label", "strong", "em"] as const)("as=%s", (as) => {
    const { container } = mount(() => <Text as={as}>x</Text>);
    expect(container.firstElementChild!.tagName).toBe(as.toUpperCase());
  });
  it("applies size/weight/color", () => {
    const { container } = mount(() => <Text size="xl" weight="semibold" color="danger">x</Text>);
    const c = container.firstElementChild!.className;
    expect(c).toContain("ds-text--xl");
    expect(c).toContain("ds-text--semibold");
    expect(c).toContain("ds-text--danger");
    expect(c).not.toContain("ds-text--md");
  });
  it("truncate and mono flags", () => {
    const { container } = mount(() => <Text truncate mono>x</Text>);
    const c = container.firstElementChild!.className;
    expect(c).toContain("ds-text--truncate");
    expect(c).toContain("ds-text--mono");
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
    const d = mount(() => <Text>x</Text>).container.firstElementChild!;
    expect(d.className.trim()).toBe("ds-text ds-text--md ds-text--regular ds-text--default");
    expect(d.className).not.toContain("undefined");
  });
});

describe("Text class", () => {
  it("has no stray whitespace or 'undefined'", () => {
    const { container } = mount(() => <Text>hi</Text>);
    const c = container.firstElementChild!.getAttribute("class")!;
    expect(c).toBe(c.trim());
    expect(c).not.toContain("undefined");
  });
});
