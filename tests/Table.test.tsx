import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Table, TableHead, TableBody, TableFooter, TableRow, TableCell, TableHeaderCell } from "../src/components/Table";

describe("Table", () => {
  it("renders structure with classes", () => {
    const { container } = mount(() => (
      <Table>
        <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell></TableRow></TableHead>
        <TableBody><TableRow><TableCell>Bob</TableCell></TableRow></TableBody>
      </Table>
    ));
    expect(container.querySelector("thead")!.className).toContain("ds-table__head");
    expect(container.querySelector("tbody")!.className).toContain("ds-table__body");
    expect(container.querySelector("tr")!.className).toContain("ds-table__row");
    expect(container.querySelector("td")!.className).toContain("ds-table__td");
    expect(container.querySelector("th")!.className).toContain("ds-table__th");
    expect(container.querySelector("th")!.getAttribute("scope")).toBe("col");
    expect(container.querySelector("td")!.textContent).toBe("Bob");
  });
  it("wrapper is a focusable labelled region", () => {
    const a = mount(() => <Table />);
    const w = a.container.querySelector(".ds-table-wrap")!;
    expect(w.getAttribute("role")).toBe("region");
    expect(w.getAttribute("tabindex")).toBe("0");
    expect(w.getAttribute("aria-label")).toBe("Scrollable table");
    const b = mount(() => <Table aria-label="Users" />);
    expect(b.container.querySelector(".ds-table-wrap")!.getAttribute("aria-label")).toBe("Users");
  });
  it("size, striped, hoverable classes", () => {
    const a = mount(() => <Table />);
    const t = a.container.querySelector("table")!;
    expect(t.className).toContain("ds-table--md");
    expect(t.className).not.toContain("striped");
    expect(t.className).not.toContain("hoverable");
    const b = mount(() => <Table size="sm" striped hoverable class="extra" />);
    const u = b.container.querySelector("table")!;
    expect(u.className).toContain("ds-table--sm");
    expect(u.className).toContain("ds-table--striped");
    expect(u.className).toContain("ds-table--hoverable");
    expect(u.className).toContain("extra");
  });
  it("caption renders only when provided", () => {
    const a = mount(() => <Table />);
    expect(a.container.querySelector("caption")).toBeNull();
    const b = mount(() => <Table caption="My caption" />);
    const cap = b.container.querySelector("caption")!;
    expect(cap.textContent).toBe("My caption");
    expect(cap.className).toContain("ds-table__caption");
  });
  it("does not leak custom props to DOM and forwards others", () => {
    const { container } = mount(() => <Table size="lg" striped data-x="1" id="t" />);
    const t = container.querySelector("table")!;
    expect(t.getAttribute("data-x")).toBe("1");
    expect(t.id).toBe("t");
    expect(t.hasAttribute("striped")).toBe(false);
    expect(t.hasAttribute("size")).toBe(false);
  });
  it("cell alignment classes", () => {
    const { container } = mount(() => (
      <Table><TableBody><TableRow>
        <TableCell>a</TableCell><TableCell align="start">b</TableCell><TableCell align="center">c</TableCell><TableCell align="end" class="k">d</TableCell>
      </TableRow></TableBody>
      <TableHead><TableRow>
        <TableHeaderCell>a</TableHeaderCell><TableHeaderCell align="start">b</TableHeaderCell><TableHeaderCell align="center">c</TableHeaderCell><TableHeaderCell align="end" scope="row">d</TableHeaderCell>
      </TableRow></TableHead></Table>
    ));
    const td = [...container.querySelectorAll("td")];
    expect(td[0].className).not.toContain("--");
    expect(td[1].className).not.toContain("--");
    expect(td[2].className).toContain("ds-table__td--center");
    expect(td[3].className).toContain("ds-table__td--end");
    expect(td[3].className).toContain("k");
    const th = [...container.querySelectorAll("th")];
    expect(th[0].className).not.toContain("--");
    expect(th[1].className).not.toContain("--");
    expect(th[2].className).toContain("ds-table__th--center");
    expect(th[3].className).toContain("ds-table__th--end");
    expect(th[3].getAttribute("scope")).toBe("row");
    expect(th[0].getAttribute("scope")).toBe("col");
  });
  it("section classes merge custom class", () => {
    const { container } = mount(() => (
      <Table><TableHead class="h"><TableRow class="r" /></TableHead><TableBody class="b" /></Table>
    ));
    expect(container.querySelector("thead")!.className).toContain("h");
    expect(container.querySelector("tbody")!.className).toContain("b");
    expect(container.querySelector("tr")!.className).toContain("r");
  });
  it("does not leak own props; exact classes", () => {
    const { container } = mount(() => (
      <Table size="sm" striped hoverable caption="c" class="k">
        <TableHead class="h"><TableRow class="r"><TableHeaderCell align="end" class="x">a</TableHeaderCell></TableRow></TableHead>
        <TableBody class="b"><TableRow><TableCell align="center" class="y">a</TableCell></TableRow></TableBody>
      </Table>
    ));
    const names = (s: string) => [...container.querySelector(s)!.attributes].map((a) => a.name).sort();
    expect(names("table")).toEqual(["class"]);
    expect(container.querySelector("table")!.className).toBe("ds-table ds-table--sm ds-table--striped ds-table--hoverable k");
    expect(names("thead")).toEqual(["class"]);
    expect(container.querySelector("thead")!.className).toBe("ds-table__head h");
    expect(container.querySelector("tbody")!.className).toBe("ds-table__body b");
    expect(container.querySelector("tr")!.className).toBe("ds-table__row r");
    expect(container.querySelector("th")!.className).toBe("ds-table__th ds-table__th--end x");
    expect(names("th")).toEqual(["class", "scope"]);
    expect(container.querySelector("td")!.className).toBe("ds-table__td ds-table__td--center y");
    expect(names("td")).toEqual(["class"]);
    const e = mount(() => <Table><TableHead><TableRow><TableHeaderCell>a</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>b</TableCell></TableRow></TableBody></Table>);
    const t = (s: string) => e.container.querySelector(s)!.className.trim();
    expect([t("table"), t("thead"), t("tbody"), t("tr"), t("th"), t("td")]).toEqual([
      "ds-table ds-table--md", "ds-table__head", "ds-table__body", "ds-table__row", "ds-table__th", "ds-table__td"]);
  });
  it("cells stay on one line unless the table, the cell or the header cell has wrap", () => {
    useStyles("src/components/Table.css");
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
    // Between words only: \`anywhere\` would let the table squeeze short words such as file.ts into "file.t" / "s".
    expect(getComputedStyle(container.querySelector(".t2 td")!).overflowWrap).toBe("break-word");
    expect(getComputedStyle(container.querySelector(".t1 td:last-child")!).overflowWrap).toBe("break-word");
    expect(container.querySelector(".t2")!.className).toContain("ds-table--wrap");
    for (const el of container.querySelectorAll("table, th, td")) expect(el.hasAttribute("wrap")).toBe(false);
  });
  it("fills the container's width unless fullWidth={false}, which sizes the table and its wrapper to the content", () => {
    useStyles("src/components/Table.css");
    const { container } = mount(() => <>
      <Table class="full"><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
      <Table class="fit" fullWidth={false}><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
    </>);
    const style = (sel: string) => getComputedStyle(container.querySelector(sel)!);
    expect(style("table.full").width).toBe("100%");
    expect(container.querySelector("table.full")!.parentElement!.className).toBe("ds-table-wrap");
    expect(style("table.fit").width).toBe("auto");
    const wrap = container.querySelector("table.fit")!.parentElement!;
    expect(wrap.className).toBe("ds-table-wrap ds-table-wrap--fit");
    expect(getComputedStyle(wrap).width).toBe("fit-content");
    expect(getComputedStyle(wrap).maxWidth).toBe("100%");
    expect(container.querySelector("table.fit")!.hasAttribute("fullwidth")).toBe(false);
  });
  it("headers are small uppercase labels unless plainHeaders, which keeps their text as written at the cells' size", () => {
    useStyles("src/components/Table.css");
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
    expect(container.querySelector("table.plain")!.className).toBe("ds-table ds-table--md ds-table--plain-headers plain");
    expect(container.querySelector("table.plain")!.hasAttribute("plainheaders")).toBe(false);
  });
  it("footer renders tfoot with class", () => {
    const { container } = mount(() => (
      <Table><TableFooter class="f"><TableRow><TableCell>Total</TableCell></TableRow></TableFooter></Table>
    ));
    const f = container.querySelector("tfoot")!;
    expect(f.className).toContain("ds-table__foot");
    expect(f.className).toContain("f");
    expect(f.textContent).toBe("Total");
  });
});
