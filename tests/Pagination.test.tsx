import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Pagination } from "../src/components/Pagination";

const labels = (c: HTMLElement) => Array.from(c.querySelectorAll("button")).map((b) => b.getAttribute("aria-label"));
const cur = (c: HTMLElement) => c.querySelector("[aria-current='page']")?.textContent;

describe("Pagination", () => {
  it("is a labelled nav with prev/next and marks current page", () => {
    const { container } = mount(() => <Pagination total={3} />);
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Pagination");
    expect(nav.classList.contains("ds-pagination")).toBe(true);
    expect(labels(container)).toEqual(["Previous page", "Page 1", "Page 2", "Page 3", "Next page"]);
    expect(cur(container)).toBe("1");
    expect(container.querySelectorAll("[aria-current]").length).toBe(1);
  });
  it("disables prev on first and next on last page (aria-disabled: they keep focus and ignore presses)", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Pagination total={3} onChange={fn} />);
    const prev = () => container.querySelector<HTMLButtonElement>("[aria-label='Previous page']")!;
    const next = () => container.querySelector<HTMLButtonElement>("[aria-label='Next page']")!;
    const off = (b: HTMLButtonElement) => b.getAttribute("aria-disabled") === "true";
    expect(off(prev())).toBe(true);
    expect(off(next())).toBe(false);
    await user.click(prev()); await settle();
    expect(fn).not.toHaveBeenCalled();
    next().focus();
    await user.keyboard("{Enter}{Enter}"); await settle();
    expect(cur(container)).toBe("3");
    expect(off(next())).toBe(true);
    expect(off(prev())).toBe(false);
    expect(document.activeElement).toBe(next()); // ran out under focus: still focused, not dropped to <body>
    await user.keyboard("{Enter}"); await settle();
    expect(cur(container)).toBe("3");
    expect(next().disabled).toBe(false);
  });
  it("navigates uncontrolled and calls onChange", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Pagination total={5} defaultPage={2} onChange={fn} />);
    expect(cur(container)).toBe("2");
    await user.click(container.querySelector("[aria-label='Page 4']")!); await settle();
    expect(fn).toHaveBeenCalledWith(4);
    expect(cur(container)).toBe("4");
    await user.click(container.querySelector("[aria-label='Previous page']")!); await settle();
    expect(fn).toHaveBeenLastCalledWith(3);
    await user.click(container.querySelector("[aria-label='Next page']")!); await settle();
    expect(fn).toHaveBeenLastCalledWith(4);
  });
  it("does not fire onChange when clicking the current page", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Pagination total={5} defaultPage={2} onChange={fn} />);
    await user.click(container.querySelector("[aria-label='Page 2']")!);
    expect(fn).not.toHaveBeenCalled();
  });
  it("is controlled by page prop", async () => {
    const fn = vi.fn();
    const [p, setP] = createSignal(1);
    const { container, user, settle } = mount(() => <Pagination total={5} page={p()} onChange={(n) => { fn(n); }} />);
    await user.click(container.querySelector("[aria-label='Page 2']")!); await settle();
    expect(fn).toHaveBeenCalledWith(2);
    expect(cur(container)).toBe("1");
    setP(5); await settle();
    expect(cur(container)).toBe("5");
  });
  it("clamps out of range page and handles total of 0", () => {
    const a = mount(() => <Pagination total={3} page={99} />);
    expect(cur(a.container)).toBe("3");
    const b = mount(() => <Pagination total={3} page={-4} />);
    expect(cur(b.container)).toBe("1");
    const c = mount(() => <Pagination total={0} />);
    expect(c.container.querySelectorAll("button[aria-disabled='true']").length).toBe(2);
  });
  it("shows ellipses for large totals and respects siblings", () => {
    const { container } = mount(() => <Pagination total={20} defaultPage={10} />);
    expect(labels(container)).toEqual(["Previous page", "Page 1", "Page 9", "Page 10", "Page 11", "Page 20", "Next page"]);
    expect(container.querySelectorAll(".ds-pagination__ellipsis").length).toBe(2);
    expect(container.querySelector(".ds-pagination__ellipsis")!.getAttribute("aria-hidden")).toBe("true");
    const b = mount(() => <Pagination total={20} defaultPage={10} siblings={2} />);
    expect(labels(b.container)).toContain("Page 8");
    expect(labels(b.container)).toContain("Page 12");
  });
  it("fills a single-page gap instead of an ellipsis", () => {
        const b = mount(() => <Pagination total={10} defaultPage={4} />);
    // 1, [2], 3,4,5, ..., 10 -> gap of exactly one page between 1 and 3 is filled
    expect(labels(b.container).slice(0, 6)).toEqual(["Previous page", "Page 1", "Page 2", "Page 3", "Page 4", "Page 5"]);
    expect(b.container.querySelectorAll(".ds-pagination__ellipsis").length).toBe(1);
  });
  it("passes extra attributes and class, allows aria-label override", () => {
    const { container } = mount(() => <Pagination total={2} class="mine" aria-label="Results" data-x="1" />);
    const nav = container.querySelector("nav")!;
    expect(nav.classList.contains("mine")).toBe(true);
    expect(nav.getAttribute("aria-label")).toBe("Results");
    expect(nav.getAttribute("data-x")).toBe("1");
  });
  it("does not leak component props to the nav element", () => {
    const { container } = mount(() => <Pagination total={4} defaultPage={2} page={2} siblings={1} onChange={() => {}} />);
    const nav = container.querySelector("nav")!;
    for (const a of ["total", "page", "defaultpage", "siblings", "onchange"]) expect(nav.hasAttribute(a)).toBe(false);
    expect(nav.className.trim()).toBe("ds-pagination");
  });
  it("showLabels adds Previous/Next text beside the arrows", () => {
    const { container } = mount(() => <Pagination total={3} showLabels />);
    const prev = container.querySelector("[aria-label='Previous page']")!;
    const next = container.querySelector("[aria-label='Next page']")!;
    expect(prev.textContent).toBe("Previous");
    expect(next.textContent).toBe("Next");
    expect(prev.firstElementChild!.tagName.toLowerCase()).toBe("svg");
    expect(next.lastElementChild!.tagName.toLowerCase()).toBe("svg");
    expect(container.querySelector("nav")!.hasAttribute("showlabels")).toBe(false);
  });
  it("omits label text by default", () => {
    const { container } = mount(() => <Pagination total={3} />);
    expect(container.querySelector("[aria-label='Previous page']")!.textContent).toBe("");
  });
  it("arrows are hidden SVG chevrons, not bidi-mirrored glyphs (CSS flips them in RTL)", () => {
    const { container } = mount(() => <Pagination total={3} />);
    const icon = (label: string) => container.querySelector(`[aria-label='${label}'] svg.ds-pagination__icon`)!;
    expect(icon("Previous page").getAttribute("aria-hidden")).toBe("true");
    expect(icon("Previous page").getAttribute("data-icon")).toBe("chevron-left");
    expect(icon("Next page").getAttribute("data-icon")).toBe("chevron-right");
    expect(container.textContent).not.toMatch(/[‹›]/);
  });
});
