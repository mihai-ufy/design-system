import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { LoadingDots } from "../../../components/LoadingDots";

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "3px, 4px or 6px dots."],
  ["label", "string", '"Loading"', "Accessible name."],
];

export default function LoadingDotsPage() {
  return (
    <PageShell title="LoadingDots" section="Components" description="A compact three-dot loading indicator for inline text and buttons, such as when something is being generated.">
      <Example code={`<LoadingDots />`}>
        <LoadingDots />
      </Example>

      <Section title="Usage">
        <Code code={`import { LoadingDots } from "design-system";

<span>Thinking <LoadingDots /></span>`} />
      </Section>

      <Section title="Sizes">
        <Example code={`<LoadingDots size="sm" />
<LoadingDots />
<LoadingDots size="lg" />`}>
          <LoadingDots size="sm" /><LoadingDots /><LoadingDots size="lg" />
        </Example>
      </Section>

      <Section title="Inline" description="Place it next to short text.">
        <Example code={`<span>Thinking <LoadingDots /></span>`}>
          <span>Thinking <LoadingDots /></span>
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
