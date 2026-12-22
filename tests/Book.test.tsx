import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Book } from "../packages/core/src/components/Book";

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("Book", () => {
  it("is an image with title label and decorative cover", () => {
    const { container } = mount(() => <Book title="Dune" />);
    expect(root(container).getAttribute("role")).toBe("img");
    expect(root(container).getAttribute("aria-label")).toBe("Dune");
    expect(container.querySelector(".ds-book__cover")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-book__title")!.textContent).toBe("Dune");
    expect(container.querySelector(".ds-book__subtitle")).toBeNull();
  });
  it("label includes subtitle", () => {
    const { container } = mount(() => <Book title="Dune" subtitle="Part 1" />);
    expect(root(container).getAttribute("aria-label")).toBe("Dune: Part 1");
    expect(container.querySelector(".ds-book__subtitle")!.textContent).toBe("Part 1");
    const padded = mount(() => <Book title="  Dune  " subtitle="  Part 1  " />);
    expect(root(padded.container).getAttribute("aria-label")).toBe("Dune: Part 1");
    const blankSub = mount(() => <Book title="Dune" subtitle="  " />);
    expect(root(blankSub.container).getAttribute("aria-label")).toBe("Dune");
    expect(blankSub.container.querySelector(".ds-book__subtitle")).toBeNull();
  });
  it("default and custom css variables", () => {
    const a = mount(() => <Book title="x" />);
    expect(root(a.container).style.getPropertyValue("--ds-book-width")).toBe("180px");
    expect(root(a.container).style.getPropertyValue("--ds-book-color")).toBe("var(--ds-primary)");
    const b = mount(() => <Book title="x" width={120} color="red" />);
    expect(root(b.container).style.getPropertyValue("--ds-book-width")).toBe("120px");
    expect(root(b.container).style.getPropertyValue("--ds-book-color")).toBe("red");
    // Degenerate widths never reach the cover: non-finite / non-positive fall back to 180, below 96 clamps up.
    for (const [width, expected] of [[0, "180px"], [-40, "180px"], [Number.NaN, "180px"], [Infinity, "180px"], [10, "96px"], [48, "96px"], [140.5, "140.5px"]] as const) {
      const d = mount(() => <Book title="x" width={width} />);
      expect(root(d.container).style.getPropertyValue("--ds-book-width")).toBe(expected);
    }
    const blank = mount(() => <Book title="x" color="  " />);
    expect(root(blank.container).style.getPropertyValue("--ds-book-color")).toBe("var(--ds-primary)");
  });
  it("merges custom style", () => {
    const { container } = mount(() => <Book title="x" style={{ margin: "4px" }} />);
    expect(root(container).style.margin).toBe("4px");
    expect(root(container).style.getPropertyValue("--ds-book-width")).toBe("180px");
  });
  it("renders children in cover and merges class", () => {
    const { container } = mount(() => <Book title="x" class="c" id="b"><span class="kid" /></Book>);
    expect(container.querySelector(".ds-book__cover .kid")).not.toBeNull();
    expect(root(container).className).toContain("ds-book");
    expect(root(container).className).toContain("c");
    expect(root(container).id).toBe("b");
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <Book title="T" subtitle="S" color="red" width={10} class="k" />);
    expect([...root(container).attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "role", "style"]);
    const d = root(mount(() => <Book title="T" />).container);
    expect(d.className).toBe("ds-book");
  });
});
