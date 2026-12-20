import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Chart } from "../src/components/Chart";
import { DirectionProvider } from "../src/components/Direction";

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
    useStyles("src/components/Chart.css");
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
});
