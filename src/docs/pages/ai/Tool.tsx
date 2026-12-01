import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, type ToolState } from "../../../components/ai/Tool";
import { Button } from "../../../components/Button";
import "./Tool.css";

const props = [
  ["Tool: open / defaultOpen / onOpenChange", "boolean / (open: boolean) => void", "false", "Controlled or uncontrolled expansion of the call."],
  ["ToolHeader: name", "string", "-", "Tool identifier shown in monospace."],
  ["ToolHeader: state", "ToolState", "-", "input-streaming, input-available, approval-requested, output-available, output-error or output-denied."],
  ["ToolHeader: duration", "string", "-", "Optional elapsed time label."],
  ["ToolInput: input", "unknown", "-", "Parameters, pretty-printed as JSON."],
  ["ToolOutput: output / errorText", "unknown / string", "-", "Result as JSON, or an error message (announced with role=alert)."],
];

const input = { query: "solidjs 2.0 release notes", max_results: 3 };
const results = { results: [
  { title: "Solid 2.0 announcement", url: "https://solidjs.com/blog/2-0" },
  { title: "Migrating to Solid 2.0", url: "https://docs.solidjs.com/migrate" },
] };
const states: ToolState[] = ["input-streaming", "input-available", "approval-requested", "output-available", "output-error", "output-denied"];

export default function ToolPage() {
  const [state, setState] = createSignal<ToolState>("output-available");
  return (
    <PageShell title="Tool" section="AI Elements">
      <div class="tlp">
        <p>Tool shows a single tool call from input to output: a collapsible card with the tool name, a status badge, the parameters and the result or error.</p>

        <h2>Interactive</h2>
        <div class="tlp__row">
          <For each={states}>{(s) => (
            <Button size="sm" variant={state() === s ? "primary" : "secondary"} onClick={() => setState(s)}>{s}</Button>
          )}</For>
        </div>
        <Tool defaultOpen>
          <ToolHeader name="web_search" state={state()} duration={state() === "output-available" ? "1.2s" : undefined} />
          <ToolContent>
            <ToolInput input={input} />
            <ToolOutput
              output={state() === "output-available" ? results : undefined}
              errorText={state() === "output-error" ? "Request failed: upstream timed out after 30s" : state() === "output-denied" ? "The user denied this tool call." : undefined}
            />
          </ToolContent>
        </Tool>

        <h2>Collapsed</h2>
        <Tool>
          <ToolHeader name="read_file" state="output-available" duration="48ms" />
          <ToolContent>
            <ToolInput input={{ path: "src/index.ts" }} />
            <ToolOutput output={"export * from './components';"} />
          </ToolContent>
        </Tool>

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
          <li>Compose <code>Tool</code>, <code>ToolHeader</code>, <code>ToolContent</code>, <code>ToolInput</code> and <code>ToolOutput</code>.</li>
          <li>Do open failed calls by default so the error is visible; keep successful ones collapsed in long transcripts.</li>
          <li>Don't put secrets in the parameters; they are rendered verbatim.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The header is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>Status is conveyed by text in the badge, never colour alone; the running spinner has an accessible label.</li>
          <li>Errors use <code>role="alert"</code>. Animation is disabled for reduced-motion users.</li>
        </ul>
      </div>
    </PageShell>
  );
}
