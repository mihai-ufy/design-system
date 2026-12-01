import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Chart } from "../../../components/Chart";
import "./Chart.css";

const data = [
  { label: "Jan", desktop: 186, mobile: 80 }, { label: "Feb", desktop: 305, mobile: 200 },
  { label: "Mar", desktop: 237, mobile: 120 }, { label: "Apr", desktop: 73, mobile: 190 },
  { label: "May", desktop: 209, mobile: 130 }, { label: "Jun", desktop: 214, mobile: 140 },
];
const series = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }];

const props = [
  ["data", "Record<string, string | number>[]", "-", "Rows; one per category."],
  ["series", "{ key: string; label?: string; color?: string }[]", "-", "Numeric series to plot. Colors default to --ds-chart-1..5."],
  ["type", '"line" | "area" | "bar"', '"line"', "Chart kind."],
  ["xKey", "string", '"label"', "Row key used for category labels."],
  ["aria-label", "string", "-", "Required accessible name."],
  ["height", "number", "260", "Plot height in pixels. Width follows the container and text stays a constant size."],
  ["grid", "boolean", "true", "Show horizontal grid lines."],
  ["legend", "boolean", "true", "Show the legend."],
  ["tooltip", "boolean", "true", "Show tooltip on hover and keyboard focus."],
  ["formatValue", "(v: number) => string", "-", "Format values in axis, tooltip and data table."],
  ["class", "string", "-", "Extra class names."],
];

export default function ChartPage() {
  return (
    <PageShell title="Chart" section="Components">
      <div class="chartdoc">
        <p>Dependency-free SVG charts with axes, grid, tooltip and legend. Colors come from <code>--ds-chart-1..5</code>.</p>

        <h2>Line</h2>
        <div class="chartdoc__box"><Chart data={data} series={series} aria-label="Visitors per month, desktop and mobile" /></div>

        <h2>Area</h2>
        <div class="chartdoc__box"><Chart type="area" data={data} series={series} aria-label="Visitors per month, area chart" /></div>

        <h2>Bar</h2>
        <div class="chartdoc__box"><Chart type="bar" data={data} series={series} aria-label="Visitors per month, bar chart" formatValue={(v) => `${v} visits`} /></div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do keep to five or fewer series and give each a legend label.</li>
          <li>Do override <code>--ds-chart-N</code> on a parent to retheme.</li>
          <li>Don't use it for dense or interactive analytics; use a dedicated charting library.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The plot is <code>role="img"</code> with your <code>aria-label</code>; the SVG itself is hidden.</li>
          <li>A visually hidden data table carries every value for screen readers.</li>
          <li>The plot is focusable: Left/Right/Home/End move the tooltip, Escape closes it.</li>
        </ul>
      </div>
    </PageShell>
  );
}
