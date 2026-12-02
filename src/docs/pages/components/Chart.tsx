import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Chart } from "../../../components/Chart";

const data = [
  { label: "Jan", desktop: 186, mobile: 80 }, { label: "Feb", desktop: 305, mobile: 200 },
  { label: "Mar", desktop: 237, mobile: 120 }, { label: "Apr", desktop: 73, mobile: 190 },
  { label: "May", desktop: 209, mobile: 130 }, { label: "Jun", desktop: 214, mobile: 140 },
];
const series = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }];

const props: PropRow[] = [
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

const dataSnippet = `const data = [
  { label: "Jan", desktop: 186, mobile: 80 },
  { label: "Feb", desktop: 305, mobile: 200 },
  …
];
const series = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }];`;

export default function ChartPage() {
  return (
    <PageShell title="Chart" section="Components" description="Dependency-free SVG charts with axes, grid, tooltip and legend, colored from --ds-chart-1..5.">
      <Example align="stretch" code={`<Chart data={data} series={series} aria-label="Visitors per month" />`}>
        <Chart data={data} series={series} aria-label="Visitors per month, desktop and mobile" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Chart } from "@mihai-ufy/design-system";

${dataSnippet}

<Chart data={data} series={series} aria-label="Visitors per month" />`} />
      </Section>

      <Section title="Line" description="The default; best for trends over time.">
        <Example align="stretch" code={`<Chart type="line" data={data} series={series} aria-label="Visitors per month" />`}>
          <Chart data={data} series={series} aria-label="Visitors per month, desktop and mobile" />
        </Example>
      </Section>

      <Section title="Area" description="Line with a filled region, for volume over time.">
        <Example align="stretch" code={`<Chart type="area" data={data} series={series} aria-label="Visitors per month" />`}>
          <Chart type="area" data={data} series={series} aria-label="Visitors per month, area chart" />
        </Example>
      </Section>

      <Section title="Bar" description={<>Compare categories; use <code>formatValue</code> to format axis and tooltip values.</>}>
        <Example align="stretch" code={`<Chart
  type="bar"
  data={data}
  series={series}
  aria-label="Visitors per month"
  formatValue={(v) => \`\${v} visits\`}
/>`}>
          <Chart type="bar" data={data} series={series} aria-label="Visitors per month, bar chart" formatValue={(v) => `${v} visits`} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep to five or fewer series and give each a legend label.", <>Override <code>--ds-chart-N</code> on a parent to retheme.</>]}
          dont={["Use it for dense or interactive analytics; use a dedicated charting library."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The plot is <code>role="img"</code> with your <code>aria-label</code>; the SVG itself is hidden.</li>
          <li>A visually hidden data table carries every value for screen readers.</li>
          <li>The plot is focusable: Left/Right/Home/End move the tooltip, Escape closes it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
