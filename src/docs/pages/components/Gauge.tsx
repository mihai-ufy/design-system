import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Gauge } from "../../../../packages/core/src/components/Gauge";

const props: PropRow[] = [
  ["value", "number", "required", "Value from 0 to max; values outside are clamped (also in aria-valuenow). NaN reads as 0."],
  ["max", "number", "100", "Upper bound (aria-valuemax). The lower bound is always 0. A non-finite or non-positive value falls back to 100."],
  ["tone", '"primary" | "success" | "danger"', '"primary"', "Arc color. Any other value reads as \"primary\"."],
  ["size", '"sm" | "md" | "lg"', '"md"', "40px, 64px or 96px; the number's font size follows. Any other value reads as md."],
  ["label", "string", '"Gauge"', "Accessible name (aria-label); not shown. A blank name reads as \"Gauge\". An aria-label you pass is ignored."],
  ["showValue", "boolean", "true", "Show the percentage of max, rounded and without a % sign, in the center."],
  ["class", "string", "-", "Added to the root's classes."],
  ["...rest", "div attributes", "-", "Forwarded to the meter div (id, title, data-* and so on). Children are not rendered."],
];

export default function GaugePage() {
  return (
    <PageShell title="Gauge" section="Components" description="Shows a single value within a range as a circular arc.">
      <Example code={`<Gauge value={60} label="Disk usage" />`}>
        <Gauge value={60} label="Disk usage" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Gauge } from "@neaguio/design-system";

<Gauge value={72} max={100} label="CPU" />`} />
      </Section>

      <Section title="Tones" description="Pick the tone to match what the value means.">
        <Example code={`<Gauge value={25} />
<Gauge value={60} tone="success" />
<Gauge value={92} tone="danger" />`}>
          <Gauge value={25} /><Gauge value={60} tone="success" /><Gauge value={92} tone="danger" />
        </Example>
      </Section>

      <Section title="Sizes" description="40px, 64px or 96px; the number scales with the ring.">
        <Example code={`<Gauge size="sm" value={50} />
<Gauge size="md" value={50} />
<Gauge size="lg" value={50} />`}>
          <Gauge size="sm" value={50} /><Gauge size="md" value={50} /><Gauge size="lg" value={50} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for a single score or utilization figure.", "Pick the tone to match meaning."]}
          dont={["Use it for task progress; use Progress.", "Rely on color alone; keep the number visible."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="meter"</code> with aria-valuemin 0, aria-valuemax <code>max</code> and aria-valuenow the value clamped into that range.</li>
          <li>Provide a label describing what is measured; without one the meter is named "Gauge".</li>
          <li>The SVG is hidden from assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
