import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Capacity } from "../../../components/Capacity";

const props: PropRow[] = [
  ["value", "number", "required", "Used amount, clamped to 0…max."],
  ["max", "number", "100", "Total capacity."],
  ["segments", "number", "10", "Number of segments; value / max of them are filled, rounded to the nearest."],
  ["label", "string", '"Capacity"', "Accessible name; an aria-label attribute can't override it."],
  ["class", "string", "-", "Extra class names on the root."],
  ["...rest", "div attributes", "-", "id, style, data-* and so on go to the root; role is always meter and children are ignored."],
];

export default function CapacityPage() {
  return (
    <PageShell title="Capacity" section="Components" description="Shows how much of a limited resource is used, as a row of segments.">
      <Example code={`<Capacity value={30} />`}>
        <Capacity value={30} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Capacity } from "@neaguio/design-system";

<Capacity value={75} label="Storage used" />`} />
      </Section>

      <Section title="Levels" description="The color turns to warning at 70% of max and to danger at 90%.">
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
          <li>Renders <code>role="meter"</code> named by <code>label</code>, with <code>aria-valuemin</code> 0, <code>aria-valuemax</code> max and <code>aria-valuenow</code> the value clamped to 0…max.</li>
          <li>Color changes are supplemental; the value is exposed to assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
