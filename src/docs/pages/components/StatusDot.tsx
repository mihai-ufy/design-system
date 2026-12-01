import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { StatusDot } from "../../../components/StatusDot";

const props: PropRow[] = [
  ["tone", "\"neutral\" | \"info\" | \"success\" | \"warning\" | \"danger\"", "\"neutral\"", "Dot color."],
  ["pulse", "boolean", "false", "Animate to indicate live activity."],
  ["label", "string", "-", "Accessible name; hidden from assistive tech when omitted."],
];

export default function StatusDotPage() {
  return (
    <PageShell title="StatusDot" section="Components" description="A small colored dot that conveys state such as online, degraded or failing.">
      <Example code={`<span><StatusDot tone="success" pulse label="Online" /> Online</span>`}>
        <span><StatusDot tone="success" pulse label="Online" /> Online</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { StatusDot } from "design-system";

<StatusDot tone="warning" /> Degraded`} />
      </Section>

      <Section title="Tones" description="Pick the tone that matches the state.">
        <Example code={`<StatusDot tone="neutral" />
<StatusDot tone="info" />
<StatusDot tone="success" />
<StatusDot tone="warning" />
<StatusDot tone="danger" />`}>
          <StatusDot tone="neutral" /><StatusDot tone="info" /><StatusDot tone="success" /><StatusDot tone="warning" /><StatusDot tone="danger" />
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
          <li>Without label it is aria-hidden; place visible text beside it.</li>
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
