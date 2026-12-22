import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Chart } from "../../../../packages/core/src/components/Chart";

const data = [
  { label: "Jan", desktop: 186, mobile: 80 }, { label: "Feb", desktop: 305, mobile: 200 },
  { label: "Mar", desktop: 237, mobile: 120 }, { label: "Apr", desktop: 73, mobile: 190 },
  { label: "May", desktop: 209, mobile: 130 }, { label: "Jun", desktop: 214, mobile: 140 },
];
const series = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }];

const props: PropRow[] = [
  ["data", "Record<string, string | number>[]", "required", "Rows, one per category. The y axis runs from 0 to the largest value rounded up. A non-array reads as no rows; entries that are not objects draw nothing, and a missing label draws an empty one."],
  ["series", "{ key: string; label?: string; color?: string }[]", "required", "Series to plot. A value that isn't a number plots as 0 and a negative plots on the axis; label defaults to key; colors default to --ds-chart-1..5, repeating after five. Entries without a non-blank key draw nothing, and a duplicate key draws nothing (the first wins)."],
  ["type", '"line" | "area" | "bar"', '"line"', "Chart kind. Any other value reads as \"line\"."],
  ["xKey", "string", '"label"', "Row key used for category labels; also the data table's first column header. A blank or non-string value reads as \"label\"."],
  ["aria-label", "string", "required", "Accessible name of the plot, also the data table's caption. A blank or non-string value draws no name."],
  ["height", "number", "260", "Plot height in pixels. Width follows the container and text stays a constant size. A non-finite or non-positive value reads as 260; the height never goes below 80."],
  ["grid", "boolean", "true", "Show dashed horizontal lines at the y-axis ticks."],
  ["legend", "boolean", "true", "Show the legend."],
  ["tooltip", "boolean", "true", "Show a tooltip for the hovered point or the one picked with the arrow keys; false also takes the plot out of the tab order."],
  ["formatValue", "(v: number) => string", "String(v)", "Format values in axis, tooltip and data table. A non-function reads as String(v)."],
  ["class", "string", "-", "Extra class names on the root."],
  ["...rest", "div attributes", "-", "id, style, data-* and so on go to the root."],
];

const dataSnippet = `const data = [
  { label: "Jan", desktop: 186, mobile: 80 },
  { label: "Feb", desktop: 305, mobile: 200 },
  { label: "Mar", desktop: 237, mobile: 120 },
  { label: "Apr", desktop: 73, mobile: 190 },
  { label: "May", desktop: 209, mobile: 130 },
  { label: "Jun", desktop: 214, mobile: 140 },
];
const series = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }];`;

export default function ChartPage() {
  return (
    <PageShell title="Chart" section="Components" description="Dependency-free SVG charts with axes, grid, tooltip and legend, colored from --ds-chart-1..5.">
      <Example align="stretch" code={`<Chart data={data} series={series} aria-label="Visitors per month, desktop and mobile" />`}>
        <Chart data={data} series={series} aria-label="Visitors per month, desktop and mobile" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Chart } from "@neaguio/design-system";

${dataSnippet}

<Chart data={data} series={series} aria-label="Visitors per month" />`} />
      </Section>

      <Section title="Line" description="The default; best for trends over time.">
        <Example align="stretch" code={`<Chart type="line" data={data} series={series} aria-label="Visitors per month, line chart" />`}>
          <Chart type="line" data={data} series={series} aria-label="Visitors per month, line chart" />
        </Example>
      </Section>

      <Section title="Area" description="Line with a filled region, for volume over time.">
        <Example align="stretch" code={`<Chart type="area" data={data} series={series} aria-label="Visitors per month, area chart" />`}>
          <Chart type="area" data={data} series={series} aria-label="Visitors per month, area chart" />
        </Example>
      </Section>

      <Section title="Bar" description={<>Compare categories; use <code>formatValue</code> to format axis, tooltip and data table values.</>}>
        <Example align="stretch" code={`<Chart
  type="bar"
  data={data}
  series={series}
  aria-label="Visitors per month, bar chart"
  formatValue={(v) => \`\${v} visits\`}
/>`}>
          <Chart type="bar" data={data} series={series} aria-label="Visitors per month, bar chart" formatValue={(v) => `${v} visits`} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A category label longer than its band clips at the viewBox instead of spilling past a 200px host; the hidden data table keeps the full label.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Chart
    data={[
      { label: "Jan", visitors: 186 },
      { label: "averylongunbreakable-category-name", visitors: 305 },
      { label: "Mar", visitors: 237 },
    ]}
    series={[{ key: "visitors", label: "Visitors" }]}
    aria-label="Visitors in a narrow host"
  />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Chart
              data={[
                { label: "Jan", visitors: 186 },
                { label: "averylongunbreakable-category-name", visitors: 305 },
                { label: "Mar", visitors: 237 },
              ]}
              series={[{ key: "visitors", label: "Visitors" }]}
              aria-label="Visitors in a narrow host"
            />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep to five or fewer series (colors repeat after five) and give each a legend label.", <>Set <code>--ds-chart-N</code> on the chart itself (through <code>class</code> or <code>style</code>) to retheme; the chart sets them on its root, so values on a parent don't reach it.</>]}
          dont={["Use it for dense or interactive analytics; use a dedicated charting library."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The plot is <code>role="img"</code> with your <code>aria-label</code>; the SVG itself is hidden.</li>
          <li>A visually hidden data table carries every value for screen readers.</li>
          <li>The plot is focusable unless <code>tooltip</code> is false: Left/Right (mirrored in right-to-left layouts), Home and End move the tooltip; the first arrow press picks the first or last point. Escape closes it, and so does moving focus or the pointer off the plot.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
