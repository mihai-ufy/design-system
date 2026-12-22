import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Container } from "../packages/core/src/components/Container";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-container");

describe("Container", () => {
  it("renders a fluid div with gutters, forwarding id and data attributes", () => {
    const { container } = mount(() => (
      <Container id="page" data-x="1"><p>Content</p></Container>
    ));
    const el = root(container)!;
    expect(el.tagName).toBe("DIV");
    expect(el.getAttribute("id")).toBe("page");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(el.hasAttribute("data-max-width")).toBe(false);
    expect(el.classList.contains("ds-container--no-gutters")).toBe(false);
    expect(el.textContent).toBe("Content");
  });

  it("caps and centers at a named breakpoint; unknown or false widths read as fluid", () => {
    const lg = root(mount(() => <Container maxWidth="lg">Wide</Container>).container)!;
    expect(lg.classList.contains("ds-container--max-lg")).toBe(true);
    expect(lg.getAttribute("data-max-width")).toBe("lg");
    for (const bad of ["xs", "huge", "", 1200, true] as never[]) {
      const el = root(mount(() => <Container maxWidth={bad}>Nope</Container>).container)!;
      expect(el.classList.contains("ds-container--max-sm")).toBe(false);
      expect(el.classList.contains("ds-container--max-md")).toBe(false);
      expect(el.classList.contains("ds-container--max-lg")).toBe(false);
      expect(el.classList.contains("ds-container--max-xl")).toBe(false);
      expect(el.hasAttribute("data-max-width")).toBe(false);
    }
    const fluid = root(mount(() => <Container maxWidth={false}>Fluid</Container>).container)!;
    expect(fluid.hasAttribute("data-max-width")).toBe(false);
  });

  it("only boolean true counts for disableGutters; blank classes draw nothing", () => {
    const truthy = root(mount(() => <Container disableGutters={1 as never}>x</Container>).container)!;
    expect(truthy.classList.contains("ds-container--no-gutters")).toBe(false);
    const off = root(mount(() => <Container disableGutters>x</Container>).container)!;
    expect(off.classList.contains("ds-container--no-gutters")).toBe(true);
    expect(root(mount(() => <Container class={42 as never}>x</Container>).container)!.className).toBe("ds-container");
    const extra = root(mount(() => <Container class="extra">x</Container>).container)!;
    expect(extra.classList.contains("extra")).toBe(true);
  });

  it("applies the breakpoint cap, gutter and centering from the stylesheet", () => {
    useStyles("packages/core/src/components/Container.css");
    const { container } = mount(() => (
      <Container maxWidth="lg" disableGutters><p>Content</p></Container>
    ));
    const el = root(container)!;
    expect(getComputedStyle(el).maxWidth).toBe("1024px");
    expect(getComputedStyle(el).paddingInline).toBe("0px");
    expect(getComputedStyle(el).marginInline).toBe("auto");
    const gutters = mount(() => <Container>Content</Container>).container;
    expect(getComputedStyle(root(gutters)!).paddingInline).toBe("16px");
  });
});
