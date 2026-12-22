import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../../../../packages/core/src/components/ai/ChainOfThought";
import "./ChainOfThought.css";

const rootProps: PropRow[] = [
  ["title", "JSX.Element", '"Chain of Thought"', "Summary shown in the trigger. A blank string reads as the default."],
  ["open", "boolean", "-", "Controlled expanded state. Only a boolean counts; anything else reads as uncontrolled."],
  ["defaultOpen", "boolean", "false", "Initial expanded state when uncontrolled. Only boolean true counts."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the panel. Only a function counts."],
  ["class", "string", "-", "Extra class names."],
];

const stepProps: PropRow[] = [
  ["label", "JSX.Element", "-", "Step heading."],
  ["description", "JSX.Element", "-", "Secondary text under the label."],
  ["status", '"complete" | "active" | "pending"', '"complete"', "Marker style; active shows a spinner. Any other value reads as \"complete\"."],
  ["icon", "JSX.Element", "-", "Custom marker icon."],
  ["children", "JSX.Element", "-", "Extra content under the step, e.g. search results."],
];

const resultsProps: PropRow[] = [
  ["results", "string[]", "-", "Source names rendered as badges. Non-arrays read as none; only non-blank strings count, trimmed and deduplicated. Empty draws nothing."],
];

export default function ChainOfThoughtPage() {
  const [stage, setStage] = createSignal(1);
  const st = (i: number) => (stage() > i ? "complete" : stage() === i ? "active" : "pending");
  return (
    <PageShell title="Chain of Thought" section="AI Elements" description="A collapsible summary that expands to show the steps an agent took to reach an answer.">
      <Example layout="column" align="stretch" minHeight={380} code={`<ChainOfThought defaultOpen title="Thinking...">
  <ChainOfThoughtStep
    label="Understand the question"
    description="User asks which regions had declining revenue in Q3."
    status="complete"
  />
  <ChainOfThoughtStep label="Searching sources" status="active">
    <ChainOfThoughtSearchResults results={["finance.q3.csv", "regions.json"]} />
  </ChainOfThoughtStep>
  <ChainOfThoughtStep label="Draft the answer" status="pending" />
</ChainOfThought>`}>
        <ChainOfThought defaultOpen title={stage() >= 4 ? "Thought for 6 seconds" : "Thinking..."}>
          <ChainOfThoughtStep label="Understand the question" description="User asks which regions had declining revenue in Q3." status={st(0)} />
          <ChainOfThoughtStep label="Searching sources" status={st(1)}>
            <ChainOfThoughtSearchResults results={["finance.q3.csv", "regions.json", "Quarterly report"]} />
          </ChainOfThoughtStep>
          <ChainOfThoughtStep label="Compare quarter over quarter" description="Computing percentage change per region." status={st(2)} />
          <ChainOfThoughtStep label="Draft the answer" status={st(3)} />
        </ChainOfThought>
        <div class="cotp__actions">
          <Button size="sm" onClick={() => setStage((s) => Math.min(4, s + 1))} aria-disabled={stage() >= 4 ? "true" : undefined}>Advance step</Button>
          <Button size="sm" variant="secondary" onClick={() => setStage(0)}>Reset</Button>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import { ChainOfThought, ChainOfThoughtStep } from "@neaguio/design-system";

<ChainOfThought title="Thought for 3 seconds">
  <ChainOfThoughtStep label="Read the file" />
</ChainOfThought>`} />
      </Section>

      <Section title="Collapsed by default" description={<>Without <code>defaultOpen</code> only the summary is visible.</>}>
        <Example align="stretch" code={`<ChainOfThought title="Thought for 3 seconds">
  <ChainOfThoughtStep label="Read the file" description="src/index.ts, 142 lines." />
  <ChainOfThoughtStep label="Apply the fix" />
</ChainOfThought>`}>
          <ChainOfThought title="Thought for 3 seconds">
            <ChainOfThoughtStep label="Read the file" description="src/index.ts, 142 lines." />
            <ChainOfThoughtStep label="Apply the fix" />
          </ChainOfThought>
        </Example>
      </Section>

      <Section title="Long steps" description="A long unbreakable title, label, description or result breaks inside a narrow container instead of pushing the trail past it.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <ChainOfThought defaultOpen title="SupercalifragilisticexpialidociousInternationalization">
    <ChainOfThoughtStep label="SupercalifragilisticexpialidociousInternationalization" description="Fetched https://example.com/supercalifragilisticexpialidocious-internationalization-report.json" status="active">
      <ChainOfThoughtSearchResults results={["supercalifragilisticexpialidocious.csv", "regions.json"]} />
    </ChainOfThoughtStep>
  </ChainOfThought>
</div>`}>
          <div style={{ "max-width": "200px" }}>
            <ChainOfThought defaultOpen title="SupercalifragilisticexpialidociousInternationalization">
              <ChainOfThoughtStep label="SupercalifragilisticexpialidociousInternationalization" description="Fetched https://example.com/supercalifragilisticexpialidocious-internationalization-report.json" status="active">
                <ChainOfThoughtSearchResults results={["supercalifragilisticexpialidocious.csv", "regions.json"]} />
              </ChainOfThoughtStep>
            </ChainOfThought>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Collapse it once the answer is ready, keeping the summary short.", <>Mark exactly one step <code>active</code> while the agent is working.</>]}
          dont={["Put long logs in steps; link to a Terminal or Task instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>Steps are an ordered list; the active step has <code>aria-current="step"</code>.</li>
          <li>Status is conveyed to screen readers as hidden text, not by colour alone.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="ChainOfThought"><PropsTable rows={rootProps} /></SubSection>
        <SubSection title="ChainOfThoughtStep"><PropsTable rows={stepProps} /></SubSection>
        <SubSection title="ChainOfThoughtSearchResults"><PropsTable rows={resultsProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
