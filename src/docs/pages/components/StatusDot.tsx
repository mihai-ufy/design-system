import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { StatusDot } from "../../../components/StatusDot";
import "./StatusDot.css";

const props: PropRow[] = [
  ["tone", "\"neutral\" | \"info\" | \"success\" | \"warning\" | \"danger\"", "\"neutral\"", "Dot color."],
  ["pulse", "boolean", "false", "Animate to indicate live activity."],
  ["label", "string", "-", "Accessible name; hidden from assistive tech when omitted."],
];

export default function StatusDotPage() {
  return (
    <PageShell title="Status dot" section="Components" description="A small colored dot that conveys state such as online, degraded or failing.">
      <Example code={`<StatusDot tone="success" /> Online`}>
        <span class="sdot__row"><StatusDot tone="success" /> Online</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { StatusDot } from "@mihai-ufy/design-system";

<StatusDot tone="warning" /> Degraded`} />
      </Section>

      <Section title="Tones" description="Pick the tone that matches the state.">
        <Example class="sdot__tones" code={`<span><StatusDot tone="neutral" /> Queued</span>
<span><StatusDot tone="info" /> Building</span>
<span><StatusDot tone="success" /> Ready</span>
<span><StatusDot tone="warning" /> Degraded</span>
<span><StatusDot tone="danger" /> Failed</span>`}>
          <span class="sdot__row"><StatusDot tone="neutral" /> Queued</span>
          <span class="sdot__row"><StatusDot tone="info" /> Building</span>
          <span class="sdot__row"><StatusDot tone="success" /> Ready</span>
          <span class="sdot__row"><StatusDot tone="warning" /> Degraded</span>
          <span class="sdot__row"><StatusDot tone="danger" /> Failed</span>
        </Example>
      </Section>

      <Section title="Pulse" description={<>Add <code>pulse</code> for live activity, such as a deployment in progress.</>}>
        <Example code={`<span><StatusDot tone="info" pulse /> Deploying</span>`}>
          <span class="sdot__row"><StatusDot tone="info" pulse /> Deploying</span>
        </Example>
      </Section>

      <Section title="Standalone" description={<>Without visible text, give the dot a <code>label</code> so screen readers announce it.</>}>
        <Example code={`<StatusDot tone="danger" label="Build failed" />`}>
          <StatusDot tone="danger" label="Build failed" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Pair it with a text label."]}
          dont={["Rely on color alone to convey status.", "Pulse many dots at once."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Without <code>label</code> it is <code>aria-hidden</code>; place visible text beside it.</li>
          <li>With label it has <code>role="img"</code>.</li>
          <li>Pulse is disabled under reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
