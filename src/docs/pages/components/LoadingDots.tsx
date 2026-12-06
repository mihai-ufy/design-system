import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { LoadingDots } from "../../../components/LoadingDots";
import { Button } from "../../../components/Button";
import "./LoadingDots.css";

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "3px, 4px or 6px dots."],
  ["label", "string", '"Loading"', "Accessible name; an aria-label attribute can't override it."],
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
