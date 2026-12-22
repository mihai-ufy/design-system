import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { DataTable } from "../packages/core/src/components/DataTable";

const data = [
  { name: "Carol", age: 41 }, { name: "alice", age: 30 }, { name: "Bob", age: 25 },
  { name: "Dave", age: 52 }, { name: "Eve", age: 19 },
];
const columns = [
  { id: "name", header: "Name", sortable: true },
  { id: "age", header: "Age", sortable: true, align: "end" as const },
];
const names = (c: HTMLElement) => [...c.querySelectorAll("tbody tr")].map((r) => r.querySelector("td:not(.ds-datatable__select)")!.textContent);
const count = (c: HTMLElement) => c.querySelector(".ds-datatable__count")!;

describe("DataTable", () => {
  it.each([
    { footer: { pageSize: 10 }, status: null, sizes: null },
    { footer: { pageSize: 10, pageSizeOptions: [5] }, status: "Page 1 of 1", sizes: ["5", "10"] },
  ])("renders headers and rows in data order, names the table, forwards class/attrs only; no checkboxes or filter; footer %o", ({ footer, status, sizes }) => {
    const { container } = mount(() => <DataTable columns={columns} data={data} {...footer} class="x" data-a="1" aria-label="People" />);
    const root = container.querySelector(".ds-datatable")!;
    expect(root.className).toBe("ds-datatable x");
    expect([...root.attributes].map((a) => a.name).sort()).toEqual(["class", "data-a"]);
    expect(container.querySelector("table")!.getAttribute("aria-label")).toBe("People");
    expect(container.querySelector(".ds-table-wrap")!.getAttribute("aria-label")).toBe("People");
    expect(container.querySelectorAll("th").length).toBe(2);
    expect(names(container)).toEqual(["Carol", "alice", "Bob", "Dave", "Eve"]);
    expect(container.querySelector("input")).toBeNull();
    expect([...container.querySelectorAll("tbody tr")].some((r) => r.hasAttribute("aria-selected"))).toBe(false);
    expect(count(container).textContent).toBe("5 row(s)");
    expect(count(container).closest("[aria-live=polite]")).not.toBeNull();
    // The rows fit one page: Pagination's page buttons stay hidden; pageSizeOptions' footer shows anyway.
    expect(container.querySelector(".ds-pagination")).toBeNull();
    expect(container.querySelector("nav") === null).toBe(status === null);
    expect(container.querySelector(".ds-table-pagination__status")?.textContent ?? null).toBe(status);
    // With pageSizeOptions, pageSize is the initial choice.
    expect(sizes && [...container.querySelectorAll("option")].map((o) => o.value)).toEqual(sizes);
    expect(container.querySelector("select")?.value ?? null).toBe(sizes && "10");
  });
  it("columns: the accessor feeds the cell text, sort and filter, cell renders; wrap and align reach header and cells", async () => {
    const { container, user, settle } = mount(() => (
      <DataTable aria-label="t" data={data} defaultSort={{ id: "n", direction: "asc" }} filterable columns={[
        { id: "n", header: "N", sortable: true, wrap: true, accessor: (r: any) => r.name, cell: (r: any) => <b>{r.name}!</b> },
        { id: "initial", header: "Initial", align: "end", accessor: (r: any) => r.name[0].toUpperCase() },
      ]} />
    ));
    const [n, initial] = container.querySelectorAll("th");
    expect(n.className).toContain("ds-table__th--wrap");
    expect(container.querySelector("td")!.className).toContain("ds-table__td--wrap");
    expect(container.querySelectorAll(".ds-table__td--wrap").length).toBe(data.length);
    expect(n.getAttribute("aria-sort")).toBe("ascending");
    expect(initial.className).toContain("ds-table__th--end");
    expect(initial.hasAttribute("aria-sort")).toBe(false);
    expect(initial.querySelector("button")).toBeNull();
    // row.n doesn't exist: the order comes from the accessor.
    expect([...container.querySelectorAll("td b")].map((b) => b.textContent)).toEqual(["alice!", "Bob!", "Carol!", "Dave!", "Eve!"]);
    expect([...container.querySelectorAll("td.ds-table__td--end")].map((td) => td.textContent)).toEqual(["A", "B", "C", "D", "E"]);
    const input = container.querySelector<HTMLInputElement>("input[type=search]")!;
    await user.type(input, "ali"); await settle();
    expect([...container.querySelectorAll("td b")].map((b) => b.textContent)).toEqual(["alice!"]);
    // The filter reads the accessor, not what `cell` renders.
    await user.clear(input); await user.type(input, "!"); await settle();
    expect(container.querySelector(".ds-datatable__empty")).not.toBeNull();
  });
  it("a header click sorts asc, desc, then clears; another column starts asc; numbers sort numerically, empty values last", async () => {
    const onSort = vi.fn();
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={[...data, { name: "Fay", age: null }]} onSortChange={onSort} />);
    const [nameBtn, ageBtn] = container.querySelectorAll<HTMLButtonElement>(".ds-datatable__sort");
    const [th, ageTh] = [nameBtn.closest("th")!, ageBtn.closest("th")!];
    const icon = (h: Element) => h.querySelector(".ds-datatable__sort-icon svg")!.getAttribute("data-icon");
    expect(th.getAttribute("aria-sort")).toBe("none");
    expect(icon(th)).toBe("chevrons-up-down");
    await user.click(nameBtn); await settle();
    expect(names(container)).toEqual(["alice", "Bob", "Carol", "Dave", "Eve", "Fay"]);
    expect(th.getAttribute("aria-sort")).toBe("ascending");
    expect(icon(th)).toBe("arrow-up");
    await user.click(nameBtn); await settle();
    expect(names(container)).toEqual(["Fay", "Eve", "Dave", "Carol", "Bob", "alice"]);
    expect(th.getAttribute("aria-sort")).toBe("descending");
    expect(icon(th)).toBe("arrow-down");
    await user.click(nameBtn); await settle();
    expect(names(container)[0]).toBe("Carol");
    expect(onSort).toHaveBeenLastCalledWith(null);
    await user.click(nameBtn); await settle();
    await user.click(ageBtn); await settle();
    expect(onSort).toHaveBeenLastCalledWith({ id: "age", direction: "asc" });
    expect([th.getAttribute("aria-sort"), ageTh.getAttribute("aria-sort")]).toEqual(["none", "ascending"]);
    expect(names(container)).toEqual(["Eve", "Bob", "alice", "Carol", "Dave", "Fay"]);
    await user.click(ageBtn); await settle();
    expect(names(container)).toEqual(["Dave", "Carol", "alice", "Bob", "Eve", "Fay"]);
  });
  it("filters by text (back to page 1), pages, shows the empty message; no own props leak", async () => {
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} selectable filterable filterPlaceholder="Search" pageSize={2} />);
    expect([...container.querySelector(".ds-datatable")!.attributes].map((a) => a.name)).toEqual(["class"]);
    const input = container.querySelector("input[type=search]") as HTMLInputElement;
    expect(input.getAttribute("aria-label")).toBe("Search");
    expect(input.placeholder).toBe("Search");
    expect(names(container)).toEqual(["Carol", "alice"]);
    await user.click(container.querySelector("[aria-label='Next page']")!); await settle();
    expect(names(container)).toEqual(["Bob", "Dave"]);
    await user.click(container.querySelector("[aria-label='Page 3']")!); await settle();
    expect(names(container)).toEqual(["Eve"]);
    await user.click(container.querySelector("[aria-label='Page 2']")!); await settle();
    await user.type(input, "E"); await settle();
    expect(names(container)).toEqual(["alice", "Dave"]);
    expect(container.querySelector("[aria-current=page]")!.textContent).toBe("1");
    await user.clear(input); await user.type(input, "ob"); await settle();
    expect(names(container)).toEqual(["Bob"]);
    expect(container.querySelector("nav")).toBeNull();
    await user.clear(input); await user.type(input, "zzz"); await settle();
    const empty = container.querySelector(".ds-datatable__empty")!;
    expect(empty.textContent).toBe("No results.");
    expect(empty.getAttribute("colspan")).toBe("3");
    // filterColumn limits the search to one column; the default placeholder and name.
    const b = mount(() => <DataTable columns={columns} data={data} filterable filterColumn="name" />);
    const input2 = b.container.querySelector("input[type=search]") as HTMLInputElement;
    expect([input2.placeholder, input2.getAttribute("aria-label")]).toEqual(["Filter...", "Filter rows"]);
    await user.type(input2, "5"); await settle();
    expect(b.container.querySelector(".ds-datatable__empty")!.textContent).toBe("No results.");
  });
  it("selects rows; select-all, indeterminate on a partial page, covers only the current page", async () => {
    const onSel = vi.fn();
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={data} selectable getRowId={(r) => r.name} onSelectionChange={onSel} pageSize={2} />);
    const boxes = () => [...container.querySelectorAll<HTMLInputElement>("tbody input[type=checkbox]")];
    const all = container.querySelector<HTMLInputElement>("thead input[type=checkbox]")!;
    expect([all.getAttribute("aria-label"), boxes()[0].getAttribute("aria-label")]).toEqual(["Select all rows", "Select row"]);
    await user.click(boxes()[1]); await settle();
    expect(onSel).toHaveBeenLastCalledWith(["alice"]);
    expect([...container.querySelectorAll("tbody tr")].map((r) => r.getAttribute("aria-selected"))).toEqual(["false", "true"]);
    expect(all.indeterminate).toBe(true);
    expect(count(container).textContent).toBe("1 of 5 row(s) selected.");
    await user.click(all); await settle();
    expect(all.checked).toBe(true);
    expect(onSel).toHaveBeenLastCalledWith(["alice", "Carol"]);
    await user.click(container.querySelector("[aria-label='Next page']")!); await settle();
    expect([all.checked, all.indeterminate, ...boxes().map((b) => b.checked)]).toEqual([false, false, false, false]);
    await user.click(boxes()[0]); await settle();
    expect(onSel).toHaveBeenLastCalledWith(["alice", "Carol", "Bob"]);
    await user.click(container.querySelector("[aria-label='Page 1']")!); await settle();
    expect(all.checked).toBe(true);
    await user.click(all); await settle();
    expect(onSel).toHaveBeenLastCalledWith(["Bob"]);
    expect(count(container).textContent).toBe("1 of 5 row(s) selected.");
  });
  it("pageSizeOptions shows rows-per-page select and page status", async () => {
    const onSize = vi.fn();
    const many = Array.from({ length: 25 }, (_, i) => ({ name: `n${i + 1}`, age: i }));
    // No getRowId: ids are the indexes in data.
    const { container, user, settle } = mount(() => <DataTable columns={columns} data={many} pageSizeOptions={[10, 20]} onPageSizeChange={onSize} selectable defaultSelected={["0", "24"]} />);
    const status = () => container.querySelector(".ds-table-pagination__status")!.textContent;
    const checked = () => [...container.querySelectorAll<HTMLInputElement>("tbody input")].map((b) => b.checked);
    expect(container.querySelectorAll("tbody tr").length).toBe(10);
    expect(status()).toBe("Page 1 of 3");
    expect(count(container).textContent).toBe("2 of 25 row(s) selected.");
    expect(checked().slice(0, 2)).toEqual([true, false]);
    await user.click(container.querySelector("[aria-label='Last page']")!); await settle();
    expect(names(container)).toEqual(["n21", "n22", "n23", "n24", "n25"]);
    expect(checked()).toEqual([false, false, false, false, true]);
    await user.selectOptions(container.querySelector("select")!, "20"); await settle();
    expect(onSize).toHaveBeenLastCalledWith(20);
    expect(status()).toBe("Page 2 of 2");
    expect(names(container)).toEqual(["n21", "n22", "n23", "n24", "n25"]);
    await user.click(container.querySelector("[aria-label='First page']")!); await settle();
    expect(container.querySelectorAll("tbody tr").length).toBe(20);
  });
  it.each([
    { pageSize: -1, rows: 5, pagination: false },
    { pageSize: 0, rows: 5, pagination: false },
    { pageSize: NaN, rows: 5, pagination: false },
    { pageSize: Infinity, rows: 5, pagination: false },
    { pageSize: 2.5, rows: 2, pagination: true },
  ])("degenerate pageSize %o shows %i rows and %s pagination", ({ pageSize, rows, pagination }) => {
    const { container } = mount(() => <DataTable columns={columns} data={data} pageSize={pageSize} />);
    expect(container.querySelectorAll("tbody tr").length).toBe(rows);
    expect(!!container.querySelector(".ds-pagination")).toBe(pagination);
  });
  it("sanitizes degenerate pageSizeOptions so the footer agrees with the rows shown", () => {
    const bad = mount(() => <DataTable columns={columns} data={data} pageSizeOptions={[-3, NaN, "5", 0] as any} />);
    expect(bad.container.querySelector(".ds-table-pagination")).toBeNull();
    expect(bad.container.querySelectorAll("tbody tr").length).toBe(5);
    const { container } = mount(() => <DataTable columns={columns} data={data} pageSizeOptions={[2.5, 10, 10]} />);
    // 2.5 truncates to 2, duplicates drop: the footer pages by 2, not by the raw first option.
    expect([...container.querySelectorAll("option")].map((o) => o.value)).toEqual(["2", "10"]);
    expect(container.querySelector(".ds-table-pagination__status")!.textContent).toBe("Page 1 of 3");
    expect(container.querySelectorAll("tbody tr").length).toBe(2);
  });
  it("sanitizes degenerate columns, data, sort, selection, filter and labels", async () => {
    // Non-array / null / header-less / duplicate columns and null rows draw nothing extra, and never throw.
    const { container, user, settle } = mount(() => (
      <DataTable aria-label="   " filterPlaceholder="   " emptyMessage={"   "} filterable filterColumn="nope" selectable
        getRowId={(r: any) => r.name} defaultSelected={["Carol", "Carol", 1 as any, ""]}
        columns={[{ header: "No id" } as any, null as any, { id: "name", header: "Name", sortable: true, align: "weird" as any }, { id: "name", header: "Name again" }, { id: "age", header: "Age" }]}
        data={[null as any, ...data]} defaultSort={{ id: "name", direction: "up" } as any} />
    ));
    expect(container.querySelectorAll("th").length).toBe(3); // select + name + age
    expect(container.querySelectorAll("th")[1].className).not.toContain("--weird");
    expect([...container.querySelectorAll("tbody tr")].map((r) => r.children[1].textContent)).toEqual(["Carol", "alice", "Bob", "Dave", "Eve"]);
    expect(container.querySelector(".ds-table-wrap")!.getAttribute("aria-label")).toBe("Scrollable table");
    const input = container.querySelector("input[type=search]") as HTMLInputElement;
    expect([input.placeholder, input.getAttribute("aria-label")]).toEqual(["Filter...", "Filter rows"]);
    expect(count(container).textContent).toBe("1 of 5 row(s) selected."); // duplicates and non-strings dropped
    // A bad direction reads as unsorted, so the first click starts ascending; an unknown filterColumn searches all columns.
    const nameBtn = container.querySelector(".ds-datatable__sort")!;
    await user.click(nameBtn); await settle();
    expect([...container.querySelectorAll("tbody tr")].map((r) => r.children[1].textContent)).toEqual(["alice", "Bob", "Carol", "Dave", "Eve"]);
    await user.type(input, "5"); await settle();
    // Bob matches only through age (25), so an unknown filterColumn really searches all columns.
    expect([...container.querySelectorAll("tbody tr")].map((r) => r.children[1].textContent)).toEqual(["Bob", "Dave"]);
    await user.clear(input); await user.type(input, "zzz"); await settle();
    expect(container.querySelector(".ds-datatable__empty")!.textContent).toBe("No results.");
    // A controlled selection that is not an array reads as empty, and a numeric row id reads as its string form.
    const controlled = mount(() => <DataTable columns={columns} data={data} selectable getRowId={() => 42 as any} selected={"Carol" as any} />);
    expect(controlled.container.querySelector(".ds-datatable__count")!.textContent).toBe("0 of 5 row(s) selected.");
    const numeric = mount(() => <DataTable columns={columns} data={data} selectable getRowId={(r: any) => r.age} defaultSelected={["41"]} />);
    expect([...numeric.container.querySelectorAll("tbody input")].map((b: any) => b.checked)).toEqual([true, false, false, false, false]);
  });
  it("checkboxes keep a 24px hit area on a 16px box, and the filter caps at its host", () => {
    useStyles("packages/core/src/components/DataTable.css");
    const { container } = mount(() => <DataTable columns={columns} data={data} selectable filterable />);
    const check = container.querySelector(".ds-datatable__check")!;
    expect([getComputedStyle(check).width, getComputedStyle(check).height]).toEqual(["16px", "16px"]);
    const wrap = getComputedStyle(check.closest(".ds-datatable__check-wrap")!);
    expect([wrap.padding, wrap.margin]).toEqual(["4px", "-4px"]); // 16 + 2*4 = a 24x24 hit area, row height unchanged
    const filter = container.querySelector(".ds-datatable__filter")!;
    expect([getComputedStyle(filter).width, getComputedStyle(filter).maxWidth, getComputedStyle(filter).minWidth]).toEqual(["100%", "320px", "0px"]);
    expect(getComputedStyle(container.querySelector(".ds-datatable")!).minWidth).toBe("0px");
  });

});
