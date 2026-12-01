import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { TablePagination } from "../src/components/TablePagination";

const q = (c: HTMLElement, label: string) => c.querySelector<HTMLButtonElement>(`[aria-label='${label}']`)!;
const status = (c: HTMLElement) => c.querySelector(".ds-table-pagination__status")!.textContent;
const summary = (c: HTMLElement) => c.querySelector(".ds-table-pagination__summary")!.textContent;
const select = (c: HTMLElement) => c.querySelector<HTMLSelectElement>("select")!;

describe("TablePagination", () => {
  it("renders summary, status, rows-per-page select and merges class/attrs", () => {
    const { container } = mount(() => <TablePagination count={57} class="x" data-a="1" />);
    const root = container.querySelector(".ds-table-pagination")!;
    expect(root.classList.contains("x")).toBe(true);
    expect(root.getAttribute("data-a")).toBe("1");
    for (const a of ["count", "pagesize", "pagesizeoptions"]) expect(root.hasAttribute(a)).toBe(false);
    expect(summary(container)).toBe("Showing 1–10 of 57");
    expect(status(container)).toBe("Page 1 of 6");
    expect([...select(container).options].map((o) => o.value)).toEqual(["10", "20", "30", "40", "50"]);
    expect(select(container).value).toBe("10");
    const label = container.querySelector("label")!;
    expect(label.textContent).toBe("Rows per page");
    expect(label.getAttribute("for")).toBe(select(container).id);
    expect(container.querySelector("nav")!.getAttribute("aria-label")).toBe("Pagination");
  });
  it("first/previous disabled on first page, next/last disabled on last", async () => {
    const onPage = vi.fn();
    const { container, user, settle } = mount(() => <TablePagination count={25} defaultPageSize={10} onPageChange={onPage} />);
    expect(q(container, "First page").disabled).toBe(true);
    expect(q(container, "Previous page").disabled).toBe(true);
    await user.click(q(container, "Next page")); await settle();
    expect(onPage).toHaveBeenLastCalledWith(2);
    expect(status(container)).toBe("Page 2 of 3");
    expect(summary(container)).toBe("Showing 11–20 of 25");
    await user.click(q(container, "Last page")); await settle();
    expect(status(container)).toBe("Page 3 of 3");
    expect(summary(container)).toBe("Showing 21–25 of 25");
    expect(q(container, "Next page").disabled).toBe(true);
    expect(q(container, "Last page").disabled).toBe(true);
    await user.click(q(container, "Previous page")); await settle();
    expect(status(container)).toBe("Page 2 of 3");
    await user.click(q(container, "First page")); await settle();
    expect(onPage).toHaveBeenLastCalledWith(1);
    expect(status(container)).toBe("Page 1 of 3");
  });
  it("changing page size keeps the first visible row on screen", async () => {
    const onSize = vi.fn();
    const onPage = vi.fn();
    const { container, user, settle } = mount(() => <TablePagination count={100} defaultPage={4} defaultPageSize={10} onPageSizeChange={onSize} onPageChange={onPage} />);
    expect(summary(container)).toBe("Showing 31–40 of 100");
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
    expect(q(container, "Next page").disabled).toBe(true);
    await user.click(q(container, "Previous page")); await settle();
    expect(page()).toBe(5);
  });
  it("clamps out-of-range pages and handles zero rows", () => {
    const a = mount(() => <TablePagination count={12} defaultPage={9} defaultPageSize={10} />);
    expect(status(a.container)).toBe("Page 2 of 2");
    const b = mount(() => <TablePagination count={0} />);
    expect(status(b.container)).toBe("Page 1 of 1");
    expect(summary(b.container)).toBe("Showing 0–0 of 0");
    expect(q(b.container, "Next page").disabled).toBe(true);
  });
  it("custom summary, custom options including current size, hidden select", () => {
    const a = mount(() => <TablePagination count={50} defaultPageSize={25} pageSizeOptions={[10, 50]}>3 selected</TablePagination>);
    expect(summary(a.container)).toBe("3 selected");
    expect([...select(a.container).options].map((o) => o.value)).toEqual(["10", "25", "50"]);
    expect(select(a.container).value).toBe("25");
    const b = mount(() => <TablePagination count={50} pageSizeOptions={[]} />);
    expect(b.container.querySelector("select")).toBeNull();
    expect(status(b.container)).toBe("Page 1 of 5");
  });
});
