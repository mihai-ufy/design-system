import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Description } from "../../../components/Description";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Label of the field."],
  ["hint", "JSX.Element", "-", "Extra help shown in a tooltip beside the title."],
  ["children", "JSX.Element", "-", "The description content."],
  ["class", "string", "-", "Extra class names."],
];

export default function DescriptionPage() {
  return (
    <PageShell title="Description" section="Components" description="Pairs a label with its value or explanatory text, optionally with a hint tooltip.">
      <Example code={`<Description title="Region">Frankfurt (fra1)</Description>
<Description title="Build time" hint="Total time spent building, excluding the queue.">
  42 seconds
</Description>`}>
        <Description title="Region">Frankfurt (fra1)</Description>
        <Description title="Build time" hint="Total time spent building, excluding the queue.">42 seconds</Description>
      </Example>

      <Section title="Usage">
        <Code code={`import { Description } from "@mihai-ufy/design-system";

<Description title="Region">Frankfurt (fra1)</Description>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep titles to one or two words.", <>Put long explanations in <code>hint</code>.</>]}
          dont={["Put essential information only in the hint."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The hint trigger is focusable and labelled "More information"; the tooltip opens on focus and hover.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
