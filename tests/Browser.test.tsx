import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Browser } from "../packages/core/src/components/Browser";

describe("Browser", () => {
  // The url cases fold into the structure test: a blank, padded or non-string url draws no (or a trimmed) pill,
  // while the bar, dots and body hold either way; the CSS guards ride on the same mounts.
  it.each([
    { url: "example.com", pill: "example.com" },
    { url: "  example.com/dashboard  ", pill: "example.com/dashboard" },
    { url: "   ", pill: null },
    { url: undefined, pill: null },
    { url: 123 as unknown as string, pill: null },
    { url: 0 as unknown as string, pill: null },
  ])("url $url draws pill $pill over children in the body under an aria-hidden bar of 3 dots", ({ url, pill }) => {
    useStyles("packages/core/src/components/Browser.css");
    const { container } = mount(() => <Browser url={url}><p class="kid">hi</p></Browser>);
    expect(container.querySelector(".ds-browser__body .kid")!.textContent).toBe("hi");
    const bar = container.querySelector(".ds-browser__bar")!;
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.querySelectorAll(".ds-browser__dots i").length).toBe(3);
    const urlEl = container.querySelector(".ds-browser__url");
    expect(urlEl?.textContent ?? null).toBe(pill);
    // The frame and body cap at their host and the body breaks long words inside instead of scrolling sideways.
    expect(getComputedStyle(container.querySelector(".ds-browser")!).maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-browser__dots")!).flexShrink).toBe("0");
    expect(getComputedStyle(container.querySelector(".ds-browser__body")!).overflowWrap).toBe("anywhere");
  });
  // The class cases fold into the forwarding test: a non-string or blank class draws none, a usable one merges,
  // and other attributes forward without leaking url or children.
  it.each([
    { cls: "c", expected: "ds-browser c" },
    { cls: undefined, expected: "ds-browser" },
    { cls: "", expected: "ds-browser" },
    { cls: "   ", expected: "ds-browser" },
    { cls: 123 as unknown as string, expected: "ds-browser" },
    { cls: true as unknown as string, expected: "ds-browser" },
  ])("class $cls draws $expected and forwards attributes without leaking url or children", ({ cls, expected }) => {
    const el = mount(() => <Browser class={cls} id="b" role="figure" aria-label="Preview" url="u">kid</Browser>).container.firstElementChild!;
    expect(el.className).toBe(expected);
    expect(el.id).toBe("b");
    expect(el.getAttribute("role")).toBe("figure");
    expect(el.getAttribute("aria-label")).toBe("Preview");
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "id", "role"]);
  });
});
