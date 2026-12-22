import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Description } from "../../../../packages/core/src/components/Description";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Label above the content; also ends the hint button's name. A blank title draws no title row, and no hint button."],
  ["hint", "JSX.Element", "-", "Extra help behind a \"?\" button beside the title: hover or focus shows it, a click, tap, Enter or Space keeps it open. A blank hint draws no button."],
  ["children", "JSX.Element", "-", "The description content. A blank one draws no content box."],
  ["class", "string", "-", "Extra class names; other div attributes are passed through to the root."],
];

export default function DescriptionPage() {
  return (
    <PageShell title="Description" section="Components" description="Pairs a label with its value or explanatory text, optionally with a hint behind a help button (a toggletip).">
      <Example code={`<Description title="Region">Frankfurt (fra1)</Description>
<Description title="Build time" hint="Total time spent building, excluding the queue.">
  42 seconds
</Description>`}>
        <Description title="Region">Frankfurt (fra1)</Description>
        <Description title="Build time" hint="Total time spent building, excluding the queue.">42 seconds</Description>
      </Example>

      <Section title="Narrow hosts" description="In a 160px host the title and content break long unbreakable words inside the dashed box, and the hint keeps its 24px target without pushing past the host.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Description title="https://subdomain.example-domain.com/api/v1/save-changes-now" hint="Total time spent building, excluding the queue.">
    https://subdomain.example-domain.com/api/v1/save-changes-now
  </Description>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Description title="https://subdomain.example-domain.com/api/v1/save-changes-now" hint="Total time spent building, excluding the queue.">
              https://subdomain.example-domain.com/api/v1/save-changes-now
            </Description>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { Description } from "@neaguio/design-system";

<Description title="Region">Frankfurt (fra1)</Description>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep titles to one or two words.", <>Put a sentence or two that explains the title in <code>hint</code>.</>]}
          dont={["Put essential information only in the hint."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The hint is a button named "More information" plus the title ("More information Build time"), so several hints on a page tell themselves apart. It references the hint text with <code>aria-describedby</code> while it shows.</li>
          <li>Hover and focus show the hint; a click, a tap, Enter or Space keeps it open until Escape, a press outside, scrolling, focus moving on or another tooltip opening, and a second one closes it. Touch screens have no hover, so a tap is how they show it.</li>
          <li>The button is a 24px target around its 16px icon.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
