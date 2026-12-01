import { For, createSignal, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Subagent, type SubagentToolCall } from "../../../components/ai/Subagent";
import { Button } from "../../../components/Button";
import "./Subagent.css";

const props = [
  ["name", "string", "-", "Subagent name shown in the header."],
  ["task", "JSX.Element", "-", "Description of the delegated task."],
  ["status", '"pending" | "running" | "completed" | "error"', '"completed"', "Run state, shown as a badge."],
  ["tools", "SubagentToolCall[]", "-", "Tool calls with name, status, input, output, error."],
  ["result", "JSX.Element", "-", "Final result of the run."],
  ["error", "string", "-", "Error message when status is error."],
  ["duration", "number", "-", "Run time in seconds."],
  ["open / defaultOpen", "boolean", "false", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when toggled."],
  ["children", "JSX.Element", "-", "Extra content rendered between tools and result."],
];

const allTools: SubagentToolCall[] = [
  { id: "1", name: "web_search", status: "completed", input: { query: "solid 2.0 async primitives" }, output: "12 results" },
  { id: "2", name: "fetch_url", status: "completed", input: { url: "https://docs.solidjs.com" }, output: "Fetched 18 KB" },
  { id: "3", name: "summarize", status: "completed", input: { maxWords: 80 }, output: "Summary generated." },
];

export default function SubagentPage() {
  const [step, setStep] = createSignal(0);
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
    <PageShell title="Subagent" section="AI Elements">
      <div class="sub">
        <p>Subagent shows a delegated agent run: its task, the tool calls it made and its final result, in a collapsible card.</p>
        <h2>Live run</h2>
        <div class="sub__row"><Button size="sm" onClick={run}>{step() === 0 ? "Start run" : "Restart"}</Button></div>
        <Subagent name="researcher" status={status()} tools={tools()} defaultOpen
          task="Find out what changed in Solid 2.0 async handling."
          result={step() >= 4 ? "Solid 2.0 treats async as first-class: computations may return promises and Loading boundaries handle pending UI." : undefined}
          duration={step() >= 4 ? 4.8 : undefined} />

        <h2>States</h2>
        <div class="sub__stack">
          <Subagent name="code-reviewer" status="completed" duration={12.4}
            task="Review the diff for correctness bugs."
            tools={[{ id: "a", name: "read_file", status: "completed", input: { path: "src/App.tsx" }, output: "142 lines" }]}
            result="No blocking issues. Two minor naming suggestions." />
          <Subagent name="deployer" status="error" defaultOpen error="Deployment timed out after 30s."
            task="Deploy preview build."
            tools={[{ id: "b", name: "deploy", status: "error", input: { env: "preview" }, error: "ETIMEDOUT" }]} />
        </div>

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
          <li>Do use it to summarise delegated work inside a chat transcript.</li>
          <li>Do keep tool inputs and outputs short; they scroll when long.</li>
          <li>Don't use it for the main assistant's own tool calls.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Headers and tool rows are buttons with <code>aria-expanded</code>; Enter and Space toggle them.</li>
          <li>Status is conveyed with text labels, not colour alone; errors use <code>role="alert"</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
