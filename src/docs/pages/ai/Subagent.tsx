import { createSignal, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Subagent, type SubagentToolCall } from "../../../../packages/core/src/components/ai/Subagent";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Subagent.css";

const props: PropRow[] = [
  ["name", "string", "-", "Subagent name shown in the header. A blank or non-string value reads as \"Subagent\"."],
  ["task", "JSX.Element", "-", "Description of the delegated task."],
  ["status", '"pending" | "running" | "completed" | "error"', '"completed"', "Run state, shown as a badge. Any other value reads as \"completed\"."],
  ["tools", "SubagentToolCall[]", "-", "Tool calls with name, status, input, output, error. A non-array draws none; entries without a non-blank string name draw nothing and are not counted."],
  ["result", "JSX.Element", "-", "Final result of the run."],
  ["error", "string", "-", "Error message when status is error. A blank or non-string value draws nothing."],
  ["duration", "number", "-", "Run time in seconds. A non-finite, negative or non-number value draws no duration."],
  ["open / defaultOpen", "boolean", "false", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when toggled. Only a function counts."],
  ["children", "JSX.Element", "-", "Extra content rendered between tools and result."],
  ["class", "string", "-", "Extra class names."],
];

const allTools: SubagentToolCall[] = [
  { id: "1", name: "web_search", status: "completed", input: { query: "solid 2.0 async primitives" }, output: "12 results" },
  { id: "2", name: "fetch_url", status: "completed", input: { url: "https://docs.solidjs.com" }, output: "Fetched 18 KB" },
  { id: "3", name: "summarize", status: "completed", input: { maxWords: 80 }, output: "Summary generated." },
];

export default function SubagentPage() {
  // Start on a finished run so the demo is not empty; "Run again" replays it.
  const [step, setStep] = createSignal(4);
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => clearInterval(timer));
  const run = () => {
    clearInterval(timer);
    setStep(1);
    timer = setInterval(() => {
      setStep((s) => { if (s >= 4) { clearInterval(timer); return s; } return s + 1; });
    }, 1200);
  };
  const tools = () => allTools.slice(0, Math.min(step(), 3)).map((t, i) =>
    i === step() - 1 && step() <= 3 ? { ...t, status: "running" as const, output: undefined } : t);
  const status = () => (step() === 0 ? "pending" : step() >= 4 ? "completed" : "running");

  return (
    <PageShell
      title="Subagent"
      section="AI Elements"
      description="Shows a delegated agent run: its task, the tool calls it made and its final result, in a collapsible card."
    >
      <Example
        layout="column"
        align="stretch"
        minHeight={300}
        class="sub__demo"
        code={`<Subagent
  name="researcher"
  status="running"
  defaultOpen
  task="Find out what changed in Solid 2.0 async handling."
  tools={[{ id: "1", name: "web_search", status: "completed", input: { query: "…" }, output: "12 results" }]}
/>`}
      >
        <div class="sub__row"><Button size="sm" variant="secondary" onClick={run} loading={step() > 0 && step() < 4}>Run again</Button></div>
        <Subagent name="researcher" status={status()} tools={tools()} defaultOpen
          task="Find out what changed in Solid 2.0 async handling."
          result={step() >= 4 ? "Solid 2.0 treats async as first-class: computations may return promises and Loading boundaries handle pending UI." : undefined}
          duration={step() >= 4 ? 4.8 : undefined} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Subagent } from "@neaguio/design-system";

<Subagent name="code-reviewer" task="Review the diff." result="No blocking issues." duration={12.4} />`} />
      </Section>

      <Section title="States" description="Completed runs collapse to a summary; failed runs show the error.">
        <Example
          layout="column"
          align="stretch"
          class="sub__demo"
          code={`<Subagent name="code-reviewer" status="completed" duration={12.4}
  task="Review the diff for correctness bugs."
  tools={[{ id: "a", name: "read_file", status: "completed", input: { path: "src/App.tsx" }, output: "142 lines" }]}
  result="No blocking issues. Two minor naming suggestions." />
<Subagent name="deployer" status="error" defaultOpen error="Deployment timed out after 30s."
  task="Deploy preview build."
  tools={[{ id: "b", name: "deploy", status: "error", input: { env: "preview" }, error: "ETIMEDOUT" }]} />`}
        >
          <Subagent name="code-reviewer" status="completed" duration={12.4}
            task="Review the diff for correctness bugs."
            tools={[{ id: "a", name: "read_file", status: "completed", input: { path: "src/App.tsx" }, output: "142 lines" }]}
            result="No blocking issues. Two minor naming suggestions." />
          <Subagent name="deployer" status="error" defaultOpen error="Deployment timed out after 30s."
            task="Deploy preview build."
            tools={[{ id: "b", name: "deploy", status: "error", input: { env: "preview" }, error: "ETIMEDOUT" }]} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the name and tool names break long unbreakable words inside the card, and the tool count moves to a second line instead of pushing the header sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Subagent name="supercalifragilisticexpialidocious" status="completed" duration={12.4} defaultOpen
    task="Find the supercalifragilisticexpialidocious session store."
    tools={[{ id: "a", name: "supercalifragilisticexpialidocious_search", status: "completed", input: { q: "…" }, output: "12 results" }]}
    result="No blocking issues." />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Subagent name="supercalifragilisticexpialidocious" status="completed" duration={12.4} defaultOpen
              task="Find the supercalifragilisticexpialidocious session store."
              tools={[{ id: "a", name: "supercalifragilisticexpialidocious_search", status: "completed", input: { q: "…" }, output: "12 results" }]}
              result="No blocking issues." />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Use it to summarise delegated work inside a chat transcript.",
            "Keep tool inputs and outputs short; they scroll when long.",
          ]}
          dont={["Use it for the main assistant's own tool calls."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Headers and tool rows are buttons with <code>aria-expanded</code>; Enter and Space toggle them.</li>
          <li>Status is conveyed with text labels, not colour alone; errors use <code>role="alert"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
