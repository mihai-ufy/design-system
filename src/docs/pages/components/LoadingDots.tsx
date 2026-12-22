import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { LoadingDots } from "../../../../packages/core/src/components/LoadingDots";
import { Button } from "../../../../packages/core/src/components/Button";
import "./LoadingDots.css";

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "3px, 4px or 6px dots. Any other value reads as \"md\"."],
  ["label", "string", '"Loading"', "Accessible name; a blank name reads as \"Loading\" and a direct aria-label names it when label is blank."],
  ["class", "string", "-", "Extra class names on the root."],
  ["...rest", "span attributes", "-", "id, style, data-* and so on go to the root; role is always status."],
];

export default function LoadingDotsPage() {
  return (
    <PageShell title="Loading dots" section="Components" description="A compact three-dot loading indicator for inline text and buttons, such as when something is being generated.">
      <Example code={`<span>Generating answer <LoadingDots /></span>`}>
        <span>Generating answer <LoadingDots /></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { LoadingDots } from "@neaguio/design-system";

<span>Thinking <LoadingDots /></span>`} />
      </Section>

      <Section title="Sizes" description="Match the dot size to the text it sits next to.">
        <Example class="ldots__sizes" code={`<LoadingDots size="sm" />
<LoadingDots />
<LoadingDots size="lg" />`}>
          <LoadingDots size="sm" /><LoadingDots /><LoadingDots size="lg" />
        </Example>
      </Section>

      <Section title="In a button" description="Show it inside a disabled button while the action runs.">
        <Example code={`<Button variant="secondary" disabled>Generating <LoadingDots label="Generating" /></Button>`}>
          <Button variant="secondary" disabled>Generating <LoadingDots label="Generating" /></Button>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a host narrower than the row, the gap gives up width first and the dots stay square, instead of pushing past the host.">
        <Example code={`<div style={{ width: "24px", "max-width": "100%" }}>
  <LoadingDots size="lg" />
</div>`}>
          <div style={{ width: "24px", "max-width": "100%" }}>
            <LoadingDots size="lg" />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it inline next to short text."]}
          dont={["Use it for long waits; use Spinner or Progress.", "Use it more than once per region."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="status"</code> with an aria-label.</li>
          <li>Dots are hidden from assistive tech.</li>
          <li>Reduced motion slows the animation.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
