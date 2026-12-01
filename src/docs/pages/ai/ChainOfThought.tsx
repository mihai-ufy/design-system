import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../components/Button";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../../../components/ai/ChainOfThought";
import "./ChainOfThought.css";

const props: PropRow[] = [
  ["title", "JSX.Element", '"Chain of Thought"', "Summary shown in the trigger."],
  ["open / defaultOpen", "boolean", "false", "Controlled / initial expanded state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the panel."],
  ["Step: label", "JSX.Element", "-", "Step heading."],
  ["Step: description", "JSX.Element", "-", "Secondary text under the label."],
  ["Step: status", '"complete" | "active" | "pending"', '"complete"', "Marker style; active shows a spinner."],
  ["Step: icon", "JSX.Element", "-", "Custom marker icon."],
  ["SearchResults: results", "string[]", "-", "Source names rendered as badges."],
];

export default function ChainOfThoughtPage() {
  const [stage, setStage] = createSignal(1);
  const st = (i: number) => (stage() > i ? "complete" : stage() === i ? "active" : "pending");
  return (
    <PageShell title="Chain of Thought" section="AI Elements" description="A collapsible summary that expands to show the steps an agent took to reach an answer.">
      <Example layout="column" align="stretch" minHeight={380} code={`<ChainOfThought defaultOpen title="Thinking...">
  <ChainOfThoughtStep label="Understand the question" description="User asks which regions had declining revenue in Q3." status="complete" />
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
          <Button size="sm" onClick={() => setStage((s) => Math.min(4, s + 1))} disabled={stage() >= 4}>Advance step</Button>
          <Button size="sm" variant="secondary" onClick={() => setStage(0)}>Reset</Button>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import { ChainOfThought, ChainOfThoughtStep } from "design-system";

<ChainOfThought title="Thought for 3 seconds">
  <ChainOfThoughtStep label="Read the file" />
</ChainOfThought>`} />
      </Section>

      <Section title="Collapsed by default" description="Without defaultOpen only the summary is visible.">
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
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
