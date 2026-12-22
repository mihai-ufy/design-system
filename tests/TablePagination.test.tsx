import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { TablePagination } from "../packages/core/src/components/TablePagination";

const q = (c: HTMLElement, label: string) => c.querySelector<HTMLButtonElement>(`[aria-label='${label}']`)!;
/** Out of pages: aria-disabled (it stays focusable), not disabled. */
const off = (b: HTMLButtonElement) => b.getAttribute("aria-disabled") === "true" && !b.disabled;
const status = (c: HTMLElement) => c.querySelector(".ds-table-pagination__status")!.textContent;
const summary = (c: HTMLElement) => c.querySelector(".ds-table-pagination__summary")!.textContent;
const select = (c: HTMLElement) => c.querySelector<HTMLSelectElement>("select")!;

describe("TablePagination", () => {
  it("renders summary, status, labelled select and nav, merges class/attrs; buttons page, the select picks a size uncontrolled, and the ends are aria-disabled", async () => {
    const onPage = vi.fn();
    const { container, user, settle } = mount(() => <TablePagination count={25} onPageChange={onPage} class="x" data-a="1" />);
    const root = container.querySelector(".ds-table-pagination")!;
    expect(root.className).toBe("ds-table-pagination x");
    expect([...root.attributes].map((a) => a.name).sort()).toEqual(["class", "data-a"]);
    expect(summary(container)).toBe("Showing 1–10 of 25");
    expect(status(container)).toBe("Page 1 of 3");
    expect([...select(container).options].map((o) => o.value)).toEqual(["10", "20", "30", "40", "50"]);
    expect(select(container).value).toBe("10");
    const label = container.querySelector("label")!;
    expect(label.textContent).toBe("Rows per page");
    expect(label.getAttribute("for")).toBe(select(container).id);
    expect(container.querySelector("nav")!.getAttribute("aria-label")).toBe("Pagination");
    expect(off(q(container, "First page"))).toBe(true);
    expect(off(q(container, "Previous page"))).toBe(true);
    expect(off(q(container, "Next page"))).toBe(false);
    expect(off(q(container, "Last page"))).toBe(false);
    await user.click(q(container, "Next page")); await settle();
    expect(onPage).toHaveBeenLastCalledWith(2);
    expect(status(container)).toBe("Page 2 of 3");
    expect(summary(container)).toBe("Showing 11–20 of 25");
    // The two that are pressable again on page 2.
    expect([off(q(container, "First page")), off(q(container, "Previous page"))]).toEqual([false, false]);
    await user.click(q(container, "Last page")); await settle();
    expect(status(container)).toBe("Page 3 of 3");
    expect(summary(container)).toBe("Showing 21–25 of 25");
    expect(off(q(container, "Next page"))).toBe(true);
    expect(off(q(container, "Last page"))).toBe(true);
    expect(document.activeElement).toBe(q(container, "Last page")); // ran out under focus: kept it
    onPage.mockClear();
    await user.click(q(container, "Last page")); await user.click(q(container, "Next page")); await settle();
    expect(onPage).not.toHaveBeenCalled();
    expect(status(container)).toBe("Page 3 of 3");
    await user.click(q(container, "Previous page")); await settle();
    expect(status(container)).toBe("Page 2 of 3");
    await user.click(q(container, "First page")); await settle();
    expect(onPage).toHaveBeenLastCalledWith(1);
    expect(status(container)).toBe("Page 1 of 3");
    // Uncontrolled, and with no onPageSizeChange: picking a size still works, and page 1 keeps its first row on screen.
    await user.selectOptions(select(container), "20"); await settle();
    expect(status(container)).toBe("Page 1 of 2");
    expect(summary(container)).toBe("Showing 1–20 of 25");
  });
  it("changing page size keeps the first visible row on screen", async () => {
    const onSize = vi.fn();
    const onPage = vi.fn();
    const { container, user, settle } = mount(() => <TablePagination count={100} defaultPage={4} defaultPageSize={10} onPageSizeChange={onSize} onPageChange={onPage} />);
    expect(summary(container)).toBe("Showing 31–40 of 100");
    await user.selectOptions(select(container), "10"); await settle();
    expect(onPage).not.toHaveBeenCalled(); // the size it already is: the page does not move, so nothing is reported
    await user.selectOptions(select(container), "20"); await settle();
    expect(onSize).toHaveBeenLastCalledWith(20);
    expect(onPage).toHaveBeenLastCalledWith(2);
    expect(status(container)).toBe("Page 2 of 5");
    expect(summary(container)).toBe("Showing 21–40 of 100");
  });
  it("controlled page and size", async () => {
    const [page, setPage] = createSignal(2);
    const { container, user, settle } = mount(() => <TablePagination count={30} page={page()} onPageChange={setPage} pageSize={5} pageSizeOptions={[5, 15]} />);
    expect(status(container)).toBe("Page 2 of 6");
    setPage(6); await settle();
    expect(off(q(container, "Next page"))).toBe(true);
    await user.click(q(container, "Previous page")); await settle();
    expect(page()).toBe(5);
  });
  // One render table: well-formed values land as written, degenerate ones (fractional, non-finite, non-array
  // options, truthy non-numbers) sanitize instead of drawing "Page NaN", "Showing 1–0" or one option per character.
  it.each([
    { name: "clamps a page past the end", props: { count: 12, defaultPage: 9, defaultPageSize: 10 }, text: "Showing 11–12 of 12", page: "Page 2 of 2", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "zero rows", props: { count: 0 }, text: "Showing 0–0 of 0", page: "Page 1 of 1", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    // A count that is not a number (a missing server field) is no rows, not "Page NaN of NaN" with four live buttons.
    { name: "a count that is not a number", props: { count: NaN }, text: "Showing 0–0 of 0", page: "Page 1 of 1", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "fractional count rounds down", props: { count: 25.7 }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "infinite count is no rows", props: { count: Infinity }, text: "Showing 0–0 of 0", page: "Page 1 of 1", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "negative count is no rows", props: { count: -5 }, text: "Showing 0–0 of 0", page: "Page 1 of 1", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "fractional page rounds down", props: { count: 25, defaultPage: 2.5 }, text: "Showing 11–20 of 25", page: "Page 2 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "NaN page is the first page", props: { count: 25, defaultPage: NaN }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "infinite page is the last page", props: { count: 25, defaultPage: Infinity }, text: "Showing 21–25 of 25", page: "Page 3 of 3", last: true, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "zero page size falls back to the first option", props: { count: 25, defaultPageSize: 0 }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "negative page size falls back to the first option", props: { count: 25, defaultPageSize: -3 }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "fractional page size rounds down", props: { count: 25, defaultPageSize: 2.5 }, text: "Showing 1–2 of 25", page: "Page 1 of 13", last: false, sizes: ["2", "10", "20", "30", "40", "50"], size: "2" },
    { name: "NaN controlled page size falls back", props: { count: 25, pageSize: NaN }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "string options read as the default, not one option per character", props: { count: 25, pageSizeOptions: "ab" as never }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10" },
    { name: "unusable option entries drop out, duplicates collapse, fractions round down", props: { count: 25, pageSizeOptions: [0, -1, NaN, 2.5, "20", 10, 10] as never }, text: "Showing 1–2 of 25", page: "Page 1 of 13", last: false, sizes: ["2", "10"], size: "2" },
    { name: "options sort and de-duplicate", props: { count: 25, pageSizeOptions: [20, 10, 20] }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20"], size: "10" },
    { name: "custom summary; options gain the current size", props: { count: 50, defaultPageSize: 25, pageSizeOptions: [10, 50], children: "3 selected" }, text: "3 selected", page: "Page 1 of 2", last: false, sizes: ["10", "25", "50"], size: "25" },
    { name: "[] hides the select; size defaults to 10", props: { count: 50, pageSizeOptions: [] }, text: "Showing 1–10 of 50", page: "Page 1 of 5", last: false, sizes: null, size: null },
    { name: "options with no usable size hide the select", props: { count: 50, pageSizeOptions: [0, -1] }, text: "Showing 1–10 of 50", page: "Page 1 of 5", last: false, sizes: null, size: null },
    { name: "non-string class draws nothing", props: { count: 25, class: 123 as never }, text: "Showing 1–10 of 25", page: "Page 1 of 3", last: false, sizes: ["10", "20", "30", "40", "50"], size: "10", cls: "ds-table-pagination" },
  ])("$name", ({ props, text, page, last, sizes, size, cls = "ds-table-pagination" }) => {
    const { container } = mount(() => <TablePagination {...props} />);
    expect(container.querySelector(".ds-table-pagination")!.getAttribute("class")).toBe(cls);
    expect(summary(container)).toBe(text);
    expect(status(container)).toBe(page);
    expect(off(q(container, "Next page"))).toBe(last);
    if (sizes) {
      expect([...select(container).options].map((o) => o.value)).toEqual(sizes);
      expect(select(container).value).toBe(size);
    } else expect(container.querySelector("select")).toBeNull();
  });
  it("non-function callbacks are ignored, not called (paging and resizing still move)", async () => {
    const { container, user, settle } = mount(() => <TablePagination count={25} onPageChange={"nope" as never} onPageSizeChange={42 as never} />);
    await user.click(q(container, "Next page")); await settle();
    expect(status(container)).toBe("Page 2 of 3");
    await user.selectOptions(select(container), "20"); await settle();
    expect(status(container)).toBe("Page 1 of 2");
  });
});
