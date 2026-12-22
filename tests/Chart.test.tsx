import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Chart, type ChartProps } from "../packages/core/src/components/Chart";
import { DirectionProvider } from "../packages/core/src/components/Direction";

const data = [{ label: "Jan", a: 10, b: 5 }, { label: "Feb", a: 20, b: 15 }, { label: "Mar", a: 15, b: 30 }];
const series = [{ key: "a", label: "Alpha" }, { key: "b", label: "Beta", color: "red" }];
const q = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(s)!;
const all = (c: HTMLElement, s: string) => [...c.querySelectorAll<HTMLElement>(s)];
const texts = (c: HTMLElement, s: string) => all(c, s).map((e) => e.textContent);
const attrs = (c: HTMLElement, s: string, a: string) => all(c, s).map((e) => e.getAttribute(a));

describe("Chart", () => {
  it.each([
    { type: undefined, lines: 2, areas: 0, fills: [] },
    { type: "area", lines: 2, areas: 2, fills: [] },
    { type: "bar", lines: 0, areas: 0, fills: ["var(--ds-chart-1)", "var(--ds-chart-1)", "var(--ds-chart-1)", "red", "red", "red"] },
  ] as const)("type $type: named role=img plot, hidden 600x260 svg, geometry, grid, legend, data table; hover highlights", async ({ type, lines, areas, fills }) => {
    const { container, user, settle } = mount(() => <Chart type={type} data={data} series={series} aria-label="Visits" />);
    const root = q(container, ".ds-chart");
    expect(root.className).toBe(`ds-chart ds-chart--${type ?? "line"}`);
    expect([...root.attributes].map((a) => a.name)).toEqual(["class"]);
    const plot = q(container, ".ds-chart__plot");
    expect(plot.getAttribute("role")).toBe("img");
    expect(plot.getAttribute("aria-label")).toBe("Visits");
    expect(plot.getAttribute("tabindex")).toBe("0");
    const svg = q(container, "svg");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect([svg.getAttribute("width"), svg.getAttribute("height"), svg.getAttribute("viewBox")]).toEqual(["600", "260", "0 0 600 260"]);
    expect(attrs(container, ".ds-chart__line", "stroke")).toEqual(lines ? ["var(--ds-chart-1)", "red"] : []);
    expect(attrs(container, ".ds-chart__area", "fill")).toEqual(areas ? ["var(--ds-chart-1)", "red"] : []);
    expect(attrs(container, ".ds-chart__bar", "fill")).toEqual(fills);
    expect(all(container, ".ds-chart__grid").length).toBe(5);
    expect(all(container, ".ds-chart__hit").length).toBe(3);
    // Edge x labels anchor inward (line/area points sit on the plot edge); bar centres are already inset.
    const xTicks = all(container, ".ds-chart__tick").filter((t) => t.getAttribute("y") === "252");
    expect(xTicks.map((t) => t.getAttribute("text-anchor"))).toEqual(type === "bar" ? ["middle", "middle", "middle"] : ["start", "middle", "end"]);
    expect(texts(container, ".ds-chart__legend-item")).toEqual(["Alpha", "Beta"]);
    expect(q(container, "caption").textContent).toBe("Visits");
    expect(texts(container, "thead th")).toEqual(["label", "Alpha", "Beta"]);
    expect(texts(container, "tbody th")).toEqual(["Jan", "Feb", "Mar"]);
    expect(texts(container, "tbody td")).toEqual(["10", "5", "20", "15", "15", "30"]);
    await user.hover(all(container, ".ds-chart__hit")[1]);
    await settle();
    // Lines and areas show a cursor and a dot per series at the point; bars dim the other categories.
    expect(all(container, ".ds-chart__cursor").length).toBe(fills.length ? 0 : 1);
    expect(attrs(container, ".ds-chart__dot", "fill")).toEqual(fills.length ? [] : ["var(--ds-chart-1)", "red"]);
    expect(attrs(container, ".ds-chart__bar", "opacity")).toEqual(fills.length ? ["0.5", "1", "0.5", "0.5", "1", "0.5"] : []);
  });

  it("options off, xKey, height, formatValue; class and attributes on the root; colors repeat after five; --ds-chart-N set on the root beats a parent's", () => {
    useStyles("packages/core/src/components/Chart.css");
    const six = ["a", "b", "c", "d", "e", "f"].map((key) => ({ key }));
    const { container } = mount(() => (
      <div style={{ "--ds-chart-1": "red" }}>
        <Chart
          type="bar" xKey="month" height={200} grid={false} legend={false} tooltip={false} formatValue={(v) => `${v}%`}
          class="x" data-a="1" style={{ "--ds-chart-2": "green" }}
          data={[{ month: "Jan", a: 1, b: "2", c: "n/a", d: 4, e: 5, f: 6 }]} series={six} aria-label="Visits"
        />
      </div>
    ));
    const root = q(container, ".ds-chart");
    expect(root.className).toBe("ds-chart ds-chart--bar x");
    expect([...root.attributes].map((a) => a.name).sort()).toEqual(["class", "data-a", "style"]);
    expect(root.getAttribute("data-a")).toBe("1");
    expect(getComputedStyle(root).getPropertyValue("--ds-chart-1")).toBe("#6366f1");
    expect(getComputedStyle(root).getPropertyValue("--ds-chart-2")).toBe("green");
    expect(q(container, "svg").getAttribute("viewBox")).toBe("0 0 600 200");
    expect(attrs(container, ".ds-chart__bar", "fill")).toEqual([1, 2, 3, 4, 5, 1].map((n) => `var(--ds-chart-${n})`));
    expect(container.querySelector(".ds-chart__grid")).toBeNull();
    expect(container.querySelector(".ds-chart__legend")).toBeNull();
    expect(container.querySelector(".ds-chart__hit")).toBeNull();
    expect(q(container, ".ds-chart__plot").hasAttribute("tabindex")).toBe(false);
    // The hidden data table stays 1px even with unbreakable cells (fixed layout), so it cannot spill a narrow host.
    expect(getComputedStyle(q(container, ".ds-chart__table")).tableLayout).toBe("fixed");
    expect(texts(container, ".ds-chart__tick")).toEqual(["0%", "2.5%", "5%", "7.5%", "10%", "Jan"]);
    expect(texts(container, "thead th")).toEqual(["month", "a", "b", "c", "d", "e", "f"]);
    expect(texts(container, "tbody tr")).toEqual(["Jan1%2%0%4%5%6%"]);
  });

  it.each([
    { dir: "ltr", fwd: "ArrowRight", back: "ArrowLeft", tickX: "34", left: 314, firstLeft: 112, lastLeft: 488 },
    { dir: "rtl", fwd: "ArrowLeft", back: "ArrowRight", tickX: "566", left: 286, firstLeft: 488, lastLeft: 112 },
  ] as const)("$dir: y ticks at the start; tooltip on hover until the pointer leaves; arrows (mirrored), Home, End, Escape, focus out", async ({ dir, fwd, back, tickX, left, firstLeft, lastLeft }) => {
    const { container, user, settle } = mount(() => (
      <DirectionProvider direction={dir}><Chart data={data} series={series} aria-label="x" formatValue={(v) => `$${v}`} /></DirectionProvider>
    ));
    const yTicks = all(container, ".ds-chart__tick").filter((t) => t.getAttribute("y") !== "252"); // x labels sit at H - 8
    expect(yTicks.map((t) => t.textContent)).toEqual(["$0", "$12.5", "$25", "$37.5", "$50"]);
    // text-anchor is logical, so "end" flips with the direction.
    yTicks.forEach((t) => expect([t.getAttribute("text-anchor"), t.getAttribute("x")]).toEqual(["end", tickX]));
    const title = () => container.querySelector(".ds-chart__tooltip-title")?.textContent ?? null;
    expect(title()).toBeNull();
    const hit = all(container, ".ds-chart__hit")[1];
    await user.hover(hit);
    await settle();
    expect(title()).toBe("Feb");
    const tip = q(container, ".ds-chart__tooltip");
    expect(tip.getAttribute("role")).toBe("status");
    expect(parseFloat(tip.style.left)).toBeCloseTo(left, 1);
    expect(texts(container, ".ds-chart__tooltip-row")).toEqual(["Alpha$20", "Beta$15"]);
    await user.unhover(hit);
    await user.hover(document.body);
    await settle();
    expect(title()).toBeNull();

    const plot = q(container, ".ds-chart__plot");
    plot.focus();
    const press = async (key: string, expected: string | null) => { await user.keyboard(`{${key}}`); await settle(); expect(title()).toBe(expected); };
    await press(fwd, "Jan");
    expect(parseFloat(q(container, ".ds-chart__tooltip").style.left)).toBe(firstLeft);
    await press(fwd, "Feb");
    await press("End", "Mar");
    expect(parseFloat(q(container, ".ds-chart__tooltip").style.left)).toBe(lastLeft);
    await press(fwd, "Mar");
    await press(back, "Feb");
    await press("Home", "Jan");
    await press(back, "Jan");
    await press("Escape", null);
    await press(back, "Mar");
    plot.blur();
    await settle();
    expect(title()).toBeNull();
  });

  // Degenerate inputs fold into one table: nothing crashes, no NaN/Infinity geometry, no "undefined" text.
  it.each([
    // No rows draws only axes (one empty path, no area path, no table rows) and keyboard never invents a point.
    { name: "empty data", props: { data: [], series: [{ key: "a" }] }, expect: { viewBox: "0 0 600 260", lines: [""], areas: [], bars: [], legend: ["a"], head: ["label", "a"], body: [], rows: 0, ticks: ["0", "0.25", "0.5", "0.75", "1"] } },
    { name: "non-array data", props: { data: "ab" as never, series: [{ key: "a" }] }, expect: { viewBox: "0 0 600 260", lines: [""], body: [], rows: 0, ticks: ["0", "0.25", "0.5", "0.75", "1"] } },
    // A null row drops; the surviving single row sits mid-plot.
    { name: "null row", props: { data: [null, { label: "B", a: 2 }] as never, series: [{ key: "a" }] }, expect: { lines: ["M314,12"], body: ["2"], rows: 1, ticks: ["0", "0.5", "1", "1.5", "2", "B"] } },
    // An unknown kind has no stylesheet and reads as a line.
    { name: "unknown type", props: { type: "pie" as never, data: [{ label: "A", a: 10 }, { label: "B", a: 20 }], series: [{ key: "a" }] }, expect: { root: "ds-chart ds-chart--line", lines: ["M40,122 L588,12"] } },
    // A blank xKey reads as "label"; a missing label is empty, never "undefined".
    { name: "blank xKey, missing label", props: { xKey: " ", data: [{ a: 5 }], series: [{ key: "a" }] }, expect: { head: ["label", "a"], body: ["5"], ticks: ["0", "1.25", "2.5", "3.75", "5", ""] } },
    // Duplicate keys keep the first, blank keys drop, a blank label reads as the key, a blank color as the default.
    { name: "duplicate/blank series", props: { type: "bar", data: [{ label: "A", a: 1, b: 2 }], series: [{ key: "a", label: "" }, { key: "a", label: "dup" }, { key: " " }, { key: "b", color: " " }] }, expect: { legend: ["a", "b"], head: ["label", "a", "b"], body: ["1", "2"], bars: [{ fill: "var(--ds-chart-1)", y: "122", height: "110" }, { fill: "var(--ds-chart-2)", y: "12", height: "220" }] } },
    // A blank name draws no aria-label and no caption text.
    { name: "blank aria-label", props: { "aria-label": "  ", data: [{ label: "A", a: 1 }], series: [{ key: "a" }] }, expect: { plotLabel: null, caption: "" } },
    { name: "NaN height", props: { height: Number.NaN, data: [{ label: "A", a: 1 }], series: [{ key: "a" }] }, expect: { viewBox: "0 0 600 260" } },
    { name: "tiny height", props: { height: 10, data: [{ label: "A", a: 1 }], series: [{ key: "a" }] }, expect: { viewBox: "0 0 600 80" } },
    { name: "non-function formatValue", props: { formatValue: "x" as never, data: [{ label: "A", a: 10 }, { label: "B", a: 20 }], series: [{ key: "a" }] }, expect: { ticks: ["0", "5", "10", "15", "20", "A", "B"] } },
    // Negatives and Infinity plot on the axis (height 0), though the table keeps the value as given (Infinity reads as 0).
    { name: "negative and Infinity values", props: { type: "bar", data: [{ label: "A", a: -10 }, { label: "B", a: Infinity }, { label: "C", a: 20 }], series: [{ key: "a" }] }, expect: { ticks: ["0", "5", "10", "15", "20", "A", "B", "C"], body: ["-10", "0", "20"], bars: [{ fill: "var(--ds-chart-1)", y: "232", height: "0" }, { fill: "var(--ds-chart-1)", y: "232", height: "0" }, { fill: "var(--ds-chart-1)", y: "12", height: "220" }] } },
    { name: "negative line value", props: { data: [{ label: "A", a: -5 }, { label: "B", a: 10 }], series: [{ key: "a" }] }, expect: { lines: ["M40,232 L588,12"], body: ["-5", "10"] } },
  ] as const)("degenerate: $name", ({ props, expect: expected }) => {
    const { container } = mount(() => <Chart aria-label="x" {...(props as ChartProps)} />);
    const look = {
      root: q(container, ".ds-chart").className,
      viewBox: q(container, "svg").getAttribute("viewBox"),
      plotLabel: q(container, ".ds-chart__plot").getAttribute("aria-label"),
      caption: q(container, "caption").textContent,
      lines: attrs(container, ".ds-chart__line", "d"),
      areas: attrs(container, ".ds-chart__area", "d"),
      bars: all(container, ".ds-chart__bar").map((b) => ({ fill: b.getAttribute("fill"), y: b.getAttribute("y"), height: b.getAttribute("height") })),
      legend: texts(container, ".ds-chart__legend-item"),
      head: texts(container, "thead th"),
      body: texts(container, "tbody td"),
      rows: all(container, "tbody tr").length,
      ticks: texts(container, ".ds-chart__tick"),
    };
    expect(look).toMatchObject(expected);
  });

  it("empty data: arrow keys, Home and End draw no tooltip and never crash", async () => {
    const { container, user, settle } = mount(() => <Chart data={[]} series={[{ key: "a" }]} aria-label="x" />);
    q(container, ".ds-chart__plot").focus();
    for (const key of ["ArrowRight", "ArrowLeft", "Home", "End", "Escape"]) {
      await user.keyboard(`{${key}}`); await settle();
      expect(container.querySelector(".ds-chart__tooltip")).toBeNull();
    }
  });
});
