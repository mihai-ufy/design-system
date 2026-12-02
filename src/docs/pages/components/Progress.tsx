import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Progress } from "../../../components/Progress";
import "./Progress.css";

const props: PropRow[] = [
  ["value", "number", "-", "Current value; omit for indeterminate."],
  ["max", "number", "100", "Upper bound."],
  ["tone", '"primary" | "success" | "danger"', '"primary"', "Bar color."],
  ["size", '"sm" | "md" | "lg"', '"md"', "4px, 8px or 12px."],
  ["label", "string", '"Progress"', "Accessible name."],
  ["showValue", "boolean", "false", "Show the percentage."],
];

export default function ProgressPage() {
  return (
    <PageShell title="Progress" section="Components" description="Shows how far a task with a known length has advanced.">
      <Example layout="column" align="stretch" class="prg__demo" code={`<Progress value={60} label="Upload" />`}>
        <Progress value={60} label="Upload" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Progress } from "@mihai-ufy/design-system";

<Progress value={60} max={100} label="Upload" showValue />`} />
      </Section>

      <Section title="Sizes and tones" description="Use success and danger tones for outcomes, and a larger size for emphasis.">
        <Example layout="column" align="stretch" class="prg__demo" code={`<Progress size="sm" value={30} showValue />
<Progress value={70} tone="success" showValue />
<Progress size="lg" value={90} tone="danger" showValue />`}>
          <Progress size="sm" value={30} showValue />
          <Progress value={70} tone="success" showValue />
          <Progress size="lg" value={90} tone="danger" showValue />
        </Example>
      </Section>

      <Section title="Indeterminate" description={<>Omit <code>value</code> when the length of the task is unknown.</>}>
        <Example layout="column" align="stretch" class="prg__demo" code={`<Progress label="Loading" />`}>
          <Progress label="Loading" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it when progress can be measured.", "Give it an accessible label."]}
          dont={["Use it for unknown durations when a Spinner suffices.", "Use it to show a static quantity; use Gauge or Capacity."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="progressbar"</code> with <code>aria-valuemin</code>, <code>aria-valuemax</code> and <code>aria-valuenow</code>.</li>
          <li><code>aria-valuenow</code> is omitted when indeterminate.</li>
          <li>Reduced motion slows the indeterminate animation.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
