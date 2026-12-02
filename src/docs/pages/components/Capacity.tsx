import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Capacity } from "../../../components/Capacity";

const props: PropRow[] = [
  ["value", "number", "required", "Used amount."],
  ["max", "number", "100", "Total capacity."],
  ["segments", "number", "10", "Number of segments."],
  ["label", "string", '"Capacity"', "Accessible name."],
];

export default function CapacityPage() {
  return (
    <PageShell title="Capacity" section="Components" description="Shows how much of a limited resource is used, as a row of segments.">
      <Example code={`<Capacity value={30} />`}>
        <Capacity value={30} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Capacity } from "@mihai-ufy/design-system";

<Capacity value={75} label="Storage used" />`} />
      </Section>

      <Section title="Levels" description="The color shifts at 70% and 90%.">
        <Example code={`<Capacity value={30} />
<Capacity value={75} />
<Capacity value={95} />`}>
          <Capacity value={30} /><Capacity value={75} /><Capacity value={95} />
        </Example>
      </Section>

      <Section title="Custom segments" description={<>Use <code>max</code> and <code>segments</code> for small counts such as seats.</>}>
        <Example code={`<Capacity value={3} max={5} segments={5} label="Seats used" />`}>
          <Capacity value={3} max={5} segments={5} label="Seats used" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for quotas and limits.", "Label what the capacity measures."]}
          dont={["Use it for progress over time.", "Use too many segments; ten is plenty."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="meter"</code> with value attributes.</li>
          <li>Color changes are supplemental; the value is exposed to assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
