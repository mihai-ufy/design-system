import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Browser } from "../src/components/Browser";

describe("Browser", () => {
  it("renders children in the body under an aria-hidden bar of 3 dots, with the url only when given", () => {
    const { container } = mount(() => <Browser url="example.com"><p class="kid">hi</p></Browser>);
    expect(container.querySelector(".ds-browser__body .kid")!.textContent).toBe("hi");
    const bar = container.querySelector(".ds-browser__bar")!;
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.querySelectorAll(".ds-browser__dots i").length).toBe(3);
    expect(bar.querySelector(".ds-browser__url")!.textContent).toBe("example.com");
    const bare = mount(() => <Browser />).container;
    expect(bare.querySelectorAll(".ds-browser__bar .ds-browser__dots i").length).toBe(3);
    expect(bare.querySelector(".ds-browser__url")).toBeNull();
  });
  it("merges class and forwards attributes without leaking url or children", () => {
    const el = mount(() => <Browser class="c" id="b" role="figure" aria-label="Preview" url="u">kid</Browser>).container.firstElementChild!;
    expect(el.className).toBe("ds-browser c");
    expect(el.id).toBe("b");
    expect(el.getAttribute("role")).toBe("figure");
    expect(el.getAttribute("aria-label")).toBe("Preview");
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "id", "role"]);
    const bare = mount(() => <Browser url="u" class="k">kid</Browser>).container.firstElementChild!;
    expect([...bare.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(mount(() => <Browser />).container.firstElementChild!.className).toBe("ds-browser");
  });
});
