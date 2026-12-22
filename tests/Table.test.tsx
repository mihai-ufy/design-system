import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Table, TableHead, TableBody, TableFooter, TableRow, TableCell, TableHeaderCell, type TableProps, type TableCellProps } from "../packages/core/src/components/Table";

const attrs = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));

describe("Table", () => {
  it.each<[string, TableProps, string, string]>([
    ["no props", {}, "ds-table ds-table--md", "ds-table-wrap"],
    ["size, striped, hoverable, class", { size: "sm", striped: true, hoverable: true, class: "extra" }, "ds-table ds-table--sm ds-table--striped ds-table--hoverable extra", "ds-table-wrap"],
    ["caption too", { size: "sm", striped: true, hoverable: true, caption: "c", class: "k" }, "ds-table ds-table--sm ds-table--striped ds-table--hoverable k", "ds-table-wrap"],
    ["wrap", { wrap: true }, "ds-table ds-table--md ds-table--wrap", "ds-table-wrap"],
    ["fullWidth={false}", { fullWidth: false }, "ds-table ds-table--md ds-table--fit", "ds-table-wrap ds-table-wrap--fit"],
    ["plainHeaders", { plainHeaders: true }, "ds-table ds-table--md ds-table--plain-headers", "ds-table-wrap"],
    ["unknown size reads as md", { size: "xl" as never }, "ds-table ds-table--md", "ds-table-wrap"],
    ["non-boolean flags read as off", { striped: "false" as never, hoverable: 1 as never, plainHeaders: "yes" as never }, "ds-table ds-table--md", "ds-table-wrap"],
    ["string fullWidth reads as full", { fullWidth: "false" as never }, "ds-table ds-table--md", "ds-table-wrap"],
    ["blank aria-label names only the region, by default", { "aria-label": "   " }, "ds-table ds-table--md", "ds-table-wrap"],
    ["non-string aria-label names only the region, by default", { "aria-label": 42 as never }, "ds-table ds-table--md", "ds-table-wrap"],
  ])("%s: exact classes on the table and its focusable region, no own prop on the DOM", (_, props, table, wrap) => {
    const { container } = mount(() => <Table {...props} />);
    const w = container.querySelector(".ds-table-wrap")!;
    expect(attrs(w)).toEqual({ class: wrap, role: "region", tabindex: "0", "aria-label": "Scrollable table" });
    expect(attrs(w.querySelector("table")!)).toEqual({ class: table });
  });
  it("forwards native attributes; aria-label names both the scroll region and the table, scope=\"row\" replaces a header cell's default", () => {
    const { container } = mount(() => (
      <Table aria-label="Users" size="lg" striped data-x="1" id="t">
        <TableHead id="h"><TableRow id="r"><TableHeaderCell id="th">Name</TableHeaderCell></TableRow></TableHead>
        <TableBody id="b"><TableRow><TableHeaderCell align="end" scope="row">Bob</TableHeaderCell><TableCell colspan={2} id="td">x</TableCell></TableRow></TableBody>
        <TableFooter id="f" />
      </Table>
    ));
    expect(attrs(container.querySelector(".ds-table-wrap")!)).toEqual({ class: "ds-table-wrap", role: "region", tabindex: "0", "aria-label": "Users" });
    expect(attrs(container.querySelector("table")!)).toEqual({ class: "ds-table ds-table--lg ds-table--striped", "aria-label": "Users", "data-x": "1", id: "t" });
    expect(attrs(container.querySelector("thead")!)).toEqual({ class: "ds-table__head", id: "h" });
    expect(attrs(container.querySelector("tr")!)).toEqual({ class: "ds-table__row", id: "r" });
    expect(attrs(container.querySelector("th")!)).toEqual({ class: "ds-table__th", scope: "col", id: "th" });
    expect(attrs(container.querySelector("tbody")!)).toEqual({ class: "ds-table__body", id: "b" });
    expect(attrs(container.querySelector("tbody th")!)).toEqual({ class: "ds-table__th ds-table__th--end", scope: "row" });
    expect(attrs(container.querySelector("td")!)).toEqual({ class: "ds-table__td", colspan: "2", id: "td" });
    expect(attrs(container.querySelector("tfoot")!)).toEqual({ class: "ds-table__foot", id: "f" });
  });
  it.each<[string, Record<"head" | "body" | "foot" | "row", string | undefined>, string[]]>([
    ["", { head: undefined, body: undefined, foot: undefined, row: undefined }, ["ds-table__head", "ds-table__body", "ds-table__foot", "ds-table__row"]],
    [" merged with class", { head: "h", body: "b", foot: "f", row: "r" }, ["ds-table__head h", "ds-table__body b", "ds-table__foot f", "ds-table__row r"]],
  ])("renders thead, tbody, tfoot and tr with their classes%s", (_, c, [head, body, foot, row]) => {
    const { container } = mount(() => (
      <Table>
        <TableHead class={c.head}><TableRow class={c.row}><TableHeaderCell>Name</TableHeaderCell></TableRow></TableHead>
        <TableBody class={c.body}><TableRow class={c.row}><TableCell>Bob</TableCell></TableRow></TableBody>
        <TableFooter class={c.foot}><TableRow class={c.row}><TableCell>Total</TableCell></TableRow></TableFooter>
      </Table>
    ));
    expect(attrs(container.querySelector("thead")!)).toEqual({ class: head });
    expect(attrs(container.querySelector("tbody")!)).toEqual({ class: body });
    expect(attrs(container.querySelector("tfoot")!)).toEqual({ class: foot });
    expect([...container.querySelectorAll("tr")].map((r) => attrs(r))).toEqual([{ class: row }, { class: row }, { class: row }]);
    expect([...container.querySelectorAll("th, td")].map((c) => c.textContent)).toEqual(["Name", "Bob", "Total"]);
  });
  it.each<[TableCellProps, string, string]>([
    [{}, "ds-table__td", "ds-table__th"],
    [{ align: "start" }, "ds-table__td", "ds-table__th"],
    [{ align: "center" }, "ds-table__td ds-table__td--center", "ds-table__th ds-table__th--center"],
    [{ align: "center", class: "y" }, "ds-table__td ds-table__td--center y", "ds-table__th ds-table__th--center y"],
    [{ align: "end", class: "k" }, "ds-table__td ds-table__td--end k", "ds-table__th ds-table__th--end k"],
    [{ wrap: true }, "ds-table__td ds-table__td--wrap", "ds-table__th ds-table__th--wrap"],
    [{ align: "left" as never }, "ds-table__td", "ds-table__th"],
    [{ align: "middle" as never, wrap: "false" as never }, "ds-table__td", "ds-table__th"],
    [{ wrap: 1 as never }, "ds-table__td", "ds-table__th"],
  ])("cells %o: exact classes, header cells get scope=\"col\", align and wrap are not passed to the DOM", (props, td, th) => {
    const { container } = mount(() => (
      <Table>
        <TableHead><TableRow><TableHeaderCell {...props}>a</TableHeaderCell></TableRow></TableHead>
        <TableBody><TableRow><TableCell {...props}>b</TableCell></TableRow></TableBody>
      </Table>
    ));
    expect(attrs(container.querySelector("th")!)).toEqual({ class: th, scope: "col" });
    expect(attrs(container.querySelector("td")!)).toEqual({ class: td });
  });
  it("header scope: valid values pass through, anything else reads as col", () => {
    const { container } = mount(() => (
      <Table><TableBody><TableRow>
        <TableHeaderCell scope={"bogus" as never}>a</TableHeaderCell>
        <TableHeaderCell scope="rowgroup">b</TableHeaderCell>
        <TableHeaderCell scope={"" as never}>c</TableHeaderCell>
      </TableRow></TableBody></Table>
    ));
    expect([...container.querySelectorAll("th")].map((th) => th.getAttribute("scope"))).toEqual(["col", "rowgroup", "col"]);
  });
  it("caption renders below the table only when provided", () => {
    useStyles("packages/core/src/components/Table.css");
    const a = mount(() => <Table />);
    expect(a.container.querySelector("caption")).toBeNull();
    const b = mount(() => <Table caption="My caption" />);
    const cap = b.container.querySelector("caption")!;
    expect(attrs(cap)).toEqual({ class: "ds-table__caption" });
    expect(cap.textContent).toBe("My caption");
    expect(getComputedStyle(cap).captionSide).toBe("bottom");
  });
  it("cells stay on one line unless the table, the cell or the header cell has wrap", () => {
    useStyles("packages/core/src/components/Table.css");
    const { container } = mount(() => <>
      <Table class="t1"><TableHead><TableRow><TableHeaderCell>h</TableHeaderCell><TableHeaderCell wrap>hw</TableHeaderCell></TableRow></TableHead>
        <TableBody><TableRow><TableCell>a</TableCell><TableCell wrap>b</TableCell></TableRow></TableBody></Table>
      <Table class="t2" wrap><TableBody><TableRow><TableCell>c</TableCell></TableRow></TableBody></Table>
    </>);
    const ws = (sel: string) => getComputedStyle(container.querySelector(sel)!).whiteSpace;
    expect(ws(".t1 th:first-child")).toBe("nowrap");
    expect(ws(".t1 th:last-child")).toBe("normal");
    expect(ws(".t1 td:first-child")).toBe("nowrap");
    expect(ws(".t1 td:last-child")).toBe("normal");
    expect(ws(".t2 td")).toBe("normal");
    // Between words only: `anywhere` would let the table squeeze short words such as file.ts into "file.t" / "s".
    expect(getComputedStyle(container.querySelector(".t2 td")!).overflowWrap).toBe("break-word");
    expect(getComputedStyle(container.querySelector(".t1 td:last-child")!).overflowWrap).toBe("break-word");
  });
  it("fills the container's width unless fullWidth={false}, which sizes the table and its wrapper to the content", () => {
    useStyles("packages/core/src/components/Table.css");
    const { container } = mount(() => <>
      <Table class="full"><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
      <Table class="fit" fullWidth={false}><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
    </>);
    const style = (sel: string) => getComputedStyle(container.querySelector(sel)!);
    expect(style("table.full").width).toBe("100%");
    expect(style("table.fit").width).toBe("auto");
    const wrap = getComputedStyle(container.querySelector("table.fit")!.parentElement!);
    expect(wrap.width).toBe("fit-content");
    expect(wrap.maxWidth).toBe("100%");
  });
  it("headers are small uppercase labels unless plainHeaders, which keeps their text as written at the cells' size", () => {
    useStyles("packages/core/src/components/Table.css");
    const { container } = mount(() => <>
      <Table class="label"><TableHead><TableRow><TableHeaderCell>file.ts</TableHeaderCell></TableRow></TableHead></Table>
      <Table class="plain" plainHeaders><TableHead><TableRow><TableHeaderCell>file.ts</TableHeaderCell></TableRow></TableHead></Table>
    </>);
    const th = (sel: string) => getComputedStyle(container.querySelector(`${sel} th`)!);
    expect(th(".label").textTransform).toBe("uppercase");
    expect(th(".label").fontSize).toBe("11px");
    expect(th(".plain").textTransform).toBe("none");
    expect(th(".plain").letterSpacing).toBe("normal");
    expect(th(".plain").fontSize).not.toBe("11px");
    expect(th(".plain").fontSize).toBe(getComputedStyle(container.querySelector("table.plain")!).fontSize);
  });
});
