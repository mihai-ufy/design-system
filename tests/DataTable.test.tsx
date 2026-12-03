import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { DataTable } from "../src/components/DataTable";

const data = [
  { name: "Carol", age: 41 }, { name: "alice", age: 30 }, { name: "Bob", age: 25 },
  { name: "Dave", age: 52 }, { name: "Eve", age: 19 },
];
const columns = [
  { id: "name", header: "Name", sortable: true },
  { id: "age", header: "Age", sortable: true, align: "end" as const },
];
const names = (c: HTMLElement) => [...c.querySelectorAll("tbody tr")].map((r) => r.querySelector("td:not(.ds-datatable__select)")!.textContent);

describe("DataTable", () => {
  it("a column with wrap lets its header and cells wrap", () => {
    const { container } = mount(() => <DataTable aria-label="t" data={data} columns={[{ id: "name", header: "Name", wrap: true }, { id: "age", header: "Age" }]} />);
    expect(container.querySelector("th")!.className).toContain("ds-table__th--wrap");
    expect(container.querySelector("td")!.className).toContain("ds-table__td--wrap");
    expect(container.querySelectorAll(".ds-table__td--wrap").length).toBe(data.length);
  });
  it("renders headers, rows and merges class/attrs", () => {
    const { container } = mount(() => <DataTable columns={columns} data={data} class="x" data-a="1" aria-label="People" />);
    const root = container.querySelector(".ds-datatable")!;
    expect(root.classList.contains("x")).toBe(true);
    expect(root.getAttribute("data-a")).toBe("1");
    expect(container.querySelector("table")!.getAttribute("aria-label")).toBe("People");
    expect(container.querySelectorAll("th").length).toBe(2);
    expect(names(container)).toEqual(["Carol", "alice", "Bob", "Dave", "Eve"]);
  });
  it("custom cell renderer and accessor", () => {
    const { container } = mount(() => <DataTable columns={[{ id: "n", header: "N", accessor: (r: any) => r.name, cell: (r: any) => <b>{r.name}!</b> }]} data={data} />);
    expect(container.querySelector("td b")!.textContent).toBe("Carol!");
  });
  it("sorts asc, desc, then clears; sets aria-sort", async () => {
    const onSort = vi.fn();
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} onSortChange={onSort} />);
    const btn = container.querySelector(".ds-datatable__sort") as HTMLButtonElement;
    const th = btn.closest("th")!;
    expect(th.getAttribute("aria-sort")).toBe("none");
    await user.click(btn); await settle();
    expect(names(container)).toEqual(["alice", "Bob", "Carol", "Dave", "Eve"]);
    expect(th.getAttribute("aria-sort")).toBe("ascending");
    await user.click(btn); await settle();
    expect(names(container)[0]).toBe("Eve");
    expect(th.getAttribute("aria-sort")).toBe("descending");
    await user.click(btn); await settle();
    expect(names(container)[0]).toBe("Carol");
    expect(onSort).toHaveBeenLastCalledWith(null);
  });
  it("sorts numbers numerically", async () => {
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} defaultSort={{ id: "age", direction: "asc" }} />);
    expect(names(container)).toEqual(["Eve", "Bob", "alice", "Carol", "Dave"]);
  });
  it("filters by text and shows empty message", async () => {
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} filterable filterPlaceholder="Search" />);
    const input = container.querySelector("input[type=search]") as HTMLInputElement;
    expect(input.getAttribute("aria-label")).toBe("Search");
    await user.type(input, "ob"); await settle();
    expect(names(container)).toEqual(["Bob"]);
    await user.clear(input); await user.type(input, "zzz"); await settle();
    expect(container.querySelector(".ds-datatable__empty")!.textContent).toBe("No results.");
  });
  it("selects rows and select-all with indeterminate state", async () => {
    const onSel = vi.fn();
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} selectable getRowId={(r) => r.name} onSelectionChange={onSel} />);
    const boxes = () => [...container.querySelectorAll<HTMLInputElement>("tbody input[type=checkbox]")];
    const all = container.querySelector<HTMLInputElement>("thead input[type=checkbox]")!;
    await user.click(boxes()[1]); await settle();
    expect(onSel).toHaveBeenLastCalledWith(["alice"]);
    expect(container.querySelectorAll("tbody tr")[1].getAttribute("aria-selected")).toBe("true");
    expect(all.indeterminate).toBe(true);
    expect(container.querySelector(".ds-datatable__count")!.textContent).toBe("1 of 5 row(s) selected.");
    await user.click(all); await settle();
    expect(all.checked).toBe(true);
    expect(onSel.mock.calls.at(-1)![0].length).toBe(5);
    await user.click(all); await settle();
    expect(onSel).toHaveBeenLastCalledWith([]);
  });
  it("no checkboxes when not selectable", () => {
    const { container } = mount(() => <DataTable columns={columns} data={data} />);
    expect(container.querySelector("input[type=checkbox]")).toBeNull();
  });
  it("paginates", async () => {
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} pageSize={2} />);
    expect(names(container)).toEqual(["Carol", "alice"]);
    await user.click(container.querySelector("[aria-label='Next page']")!); await settle();
    expect(names(container)).toEqual(["Bob", "Dave"]);
    await user.click(container.querySelector("[aria-label='Page 3']")!); await settle();
    expect(names(container)).toEqual(["Eve"]);
  });
  it("no pagination when rows fit one page", () => {
    const { container } = mount(() => <DataTable columns={columns} data={data} pageSize={10} />);
    expect(container.querySelector("nav")).toBeNull();
  });
  it("does not leak custom props to DOM", () => {
    const { container } = mount(() => <DataTable columns={columns} data={data} selectable filterable pageSize={2} />);
    const root = container.querySelector(".ds-datatable")!;
    for (const a of ["columns", "data", "selectable", "filterable", "pagesize"]) expect(root.hasAttribute(a)).toBe(false);
  });
  it("pageSizeOptions shows rows-per-page select and page status", async () => {
    const onSize = vi.fn();
    const many = Array.from({ length: 25 }, (_, i) => ({ name: `n${i + 1}`, age: i }));
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={many} pageSizeOptions={[10, 20]} onPageSizeChange={onSize} selectable />);
    const status = () => container.querySelector(".ds-table-pagination__status")!.textContent;
    expect(container.querySelectorAll("tbody tr").length).toBe(10);
    expect(status()).toBe("Page 1 of 3");
    expect(container.querySelector(".ds-datatable__count")!.textContent).toBe("0 of 25 row(s) selected.");
    await user.click(container.querySelector("[aria-label='Last page']")!); await settle();
    expect(names(container)).toEqual(["n21", "n22", "n23", "n24", "n25"]);
    await user.selectOptions(container.querySelector("select")!, "20"); await settle();
    expect(onSize).toHaveBeenLastCalledWith(20);
    expect(status()).toBe("Page 2 of 2");
    expect(names(container)).toEqual(["n21", "n22", "n23", "n24", "n25"]);
    await user.click(container.querySelector("[aria-label='First page']")!); await settle();
    expect(container.querySelectorAll("tbody tr").length).toBe(20);
  });
  it("pageSizeOptions footer stays visible on a single page", () => {
    const { container } = mount(() => <DataTable columns={columns} data={data} pageSizeOptions={[10]} />);
    expect(container.querySelector(".ds-table-pagination__status")!.textContent).toBe("Page 1 of 1");
    expect(container.querySelector(".ds-datatable__count")!.textContent).toBe("5 row(s)");
    expect(container.querySelector(".ds-datatable")!.hasAttribute("pagesizeoptions")).toBe(false);
  });
});
