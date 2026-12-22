import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Capacity } from "../../../../packages/core/src/components/Capacity";

const props: PropRow[] = [
  ["value", "number", "required", "Used amount, clamped to 0…max; NaN or a non-number reads as 0 and infinities clamp to the ends."],
  ["max", "number", "100", "Total capacity; a non-finite or non-positive value falls back to 100."],
  ["segments", "number", "10", "Number of segments; value / max of them are filled, rounded to the nearest. A non-finite value below 1 falls back to 10, fractional values round down, and more than 100 reads as 100."],
  ["label", "string", '"Capacity"', "Accessible name; an aria-label attribute can't override it. A blank or non-string name reads as \"Capacity\"."],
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

      <Section title="Narrow containers" description="Segments shrink to share a narrow host instead of pushing past it, so forty segments fit a 200px container.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Capacity value={30} segments={40} label="Many segments" />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Capacity value={30} segments={40} label="Many segments" />
          </div>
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
