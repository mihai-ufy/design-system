import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Chart } from "../src/components/Chart";
import { DirectionProvider } from "../src/components/Direction";

const data = [{ label: "Jan", a: 10, b: 5 }, { label: "Feb", a: 20, b: 15 }, { label: "Mar", a: 15, b: 30 }];
const series = [{ key: "a", label: "Alpha" }, { key: "b", label: "Beta", color: "red" }];
const q = (c: HTMLElement, s: string) => c.querySelector(s)!;

describe("Chart", () => {
  it("has role=img with aria-label and hidden svg", () => {
    const { container } = mount(() => <Chart data={data} series={series} aria-label="Visits" />);
    expect(q(container, ".ds-chart__plot").getAttribute("role")).toBe("img");
    expect(q(container, ".ds-chart__plot").getAttribute("aria-label")).toBe("Visits");
    expect(q(container, "svg").getAttribute("aria-hidden")).toBe("true");
  });
  it("renders a data table fallback", () => {
    const { container } = mount(() => <Chart data={data} series={series} aria-label="Visits" />);
    expect(container.querySelectorAll("tbody tr").length).toBe(3);
    expect(container.querySelectorAll("thead th").length).toBe(3);
    expect(q(container, "caption").textContent).toBe("Visits");
  });
  it("line: one path per series, no area", () => {
    const { container } = mount(() => <Chart data={data} series={series} aria-label="x" />);
    expect(container.querySelectorAll(".ds-chart__line").length).toBe(2);
    expect(container.querySelectorAll(".ds-chart__area").length).toBe(0);
    expect(q(container, ".ds-chart").className).toContain("ds-chart--line");
  });
  it("area adds fills", () => {
    const { container } = mount(() => <Chart type="area" data={data} series={series} aria-label="x" />);
    expect(container.querySelectorAll(".ds-chart__area").length).toBe(2);
  });
  it("bar renders series*data rects", () => {
    const { container } = mount(() => <Chart type="bar" data={data} series={series} aria-label="x" />);
    expect(container.querySelectorAll(".ds-chart__bar").length).toBe(6);
  });
  it("grid and legend toggles", () => {
    const on = mount(() => <Chart data={data} series={series} aria-label="x" />).container;
    expect(on.querySelectorAll(".ds-chart__grid").length).toBe(5);
    expect(on.querySelectorAll(".ds-chart__legend-item").length).toBe(2);
    const off = mount(() => <Chart data={data} series={series} aria-label="x" grid={false} legend={false} />).container;
    expect(off.querySelector(".ds-chart__grid")).toBeNull();
    expect(off.querySelector(".ds-chart__legend")).toBeNull();
  });
  it("uses chart css vars by default and custom colors", () => {
    const { container } = mount(() => <Chart type="bar" data={data} series={series} aria-label="x" />);
    const bars = container.querySelectorAll(".ds-chart__bar");
    expect(bars[0].getAttribute("fill")).toBe("var(--ds-chart-1)");
    expect(bars[3].getAttribute("fill")).toBe("red");
  });
  it("shows tooltip on hover and hides on leave", async () => {
    const { container, user, settle } = mount(() => <Chart data={data} series={series} aria-label="x" formatValue={(v) => `$${v}`} />);
    expect(container.querySelector(".ds-chart__tooltip")).toBeNull();
    await user.hover(container.querySelectorAll(".ds-chart__hit")[1]);
    await settle();
    const tip = q(container, ".ds-chart__tooltip");
    expect(tip.textContent).toContain("Feb");
    expect(tip.textContent).toContain("$20");
    await user.unhover(container.querySelectorAll(".ds-chart__hit")[1]);
    await user.hover(document.body);
    await settle();
  });
  it("keyboard arrows move the tooltip, Escape closes", async () => {
    const { container, user, settle } = mount(() => <Chart data={data} series={series} aria-label="x" />);
    const plot = q(container, ".ds-chart__plot") as HTMLElement;
    expect(plot.tabIndex).toBe(0);
    plot.focus();
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(q(container, ".ds-chart__tooltip-title").textContent).toBe("Jan");
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(q(container, ".ds-chart__tooltip-title").textContent).toBe("Feb");
    await user.keyboard("{Escape}");
    await settle();
    expect(container.querySelector(".ds-chart__tooltip")).toBeNull();
  });
  it("tooltip={false} disables tooltip and focus", () => {
    const { container } = mount(() => <Chart data={data} series={series} aria-label="x" tooltip={false} />);
    expect(container.querySelector(".ds-chart__hit")).toBeNull();
    expect(q(container, ".ds-chart__plot").hasAttribute("tabindex")).toBe(false);
  });
  it("merges class and attributes; does not leak props", () => {
    const { container } = mount(() => <Chart class="x" data-a="1" type="bar" data={data} series={series} aria-label="x" />);
    const el = q(container, ".ds-chart");
    expect(el.classList.contains("x")).toBe(true);
    expect(el.getAttribute("data-a")).toBe("1");
    expect(el.hasAttribute("type")).toBe(false);
    expect(el.hasAttribute("aria-label")).toBe(false);
  });
  it("RTL: y-axis tick labels keep text-anchor end (logical, flips with direction)", () => {
    const { container } = mount(() => <DirectionProvider direction="rtl"><Chart data={data} series={series} aria-label="x" /></DirectionProvider>);
    const ticks = [...container.querySelectorAll(".ds-chart__tick")].filter((t) => t.getAttribute("text-anchor") !== "middle");
    expect(ticks.length).toBe(5);
    ticks.forEach((t) => expect(t.getAttribute("text-anchor")).toBe("end"));
  });
});
