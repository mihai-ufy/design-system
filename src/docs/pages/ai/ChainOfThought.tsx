import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../../../components/ai/ChainOfThought";
import "./ChainOfThought.css";

const props = [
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
    <PageShell title="Chain of Thought" section="AI Elements">
      <div class="cotp">
        <p>Chain of Thought is a collapsible summary that expands to show the steps an agent took to reach an answer.</p>
        <h2>Live example</h2>
        <div class="cotp__row">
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
        </div>

        <h2>Collapsed by default</h2>
        <ChainOfThought title="Thought for 3 seconds">
          <ChainOfThoughtStep label="Read the file" description="src/index.ts, 142 lines." />
          <ChainOfThoughtStep label="Apply the fix" />
        </ChainOfThought>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do collapse it once the answer is ready, keeping the summary short.</li>
          <li>Do mark exactly one step <code>active</code> while the agent is working.</li>
          <li>Don't put long logs in steps; link to a Terminal or Task instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>Steps are an ordered list; the active step has <code>aria-current="step"</code>.</li>
          <li>Status is conveyed to screen readers as hidden text, not by colour alone.</li>
        </ul>
      </div>
    </PageShell>
  );
}
