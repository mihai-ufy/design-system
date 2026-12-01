import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { StackTrace } from "../../../components/ai/StackTrace";
import "./StackTrace.css";

const TRACE = `TypeError: Cannot read properties of undefined (reading 'id')
    at resolveCustomer (/app/src/tools/billing.ts:42:18)
    at runTool (/app/src/agent/runner.ts:118:24)
    at async Agent.step (/app/src/agent/agent.ts:77:9)
    at processTicksAndRejections (node:internal/process/task_queues:95:5)
    at Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)
    at next (/app/node_modules/express/lib/router/route.js:149:13)`;

const props = [
  ["trace", "string", "-", "Raw V8-style stack trace text."],
  ["defaultOpen", "boolean", "true", "Whether the frame list starts expanded."],
  ["defaultShowInternal", "boolean", "false", "Show node_modules and node: frames initially."],
  ["onFrameClick", "(frame: StackFrame) => void", "-", "Makes frames with a location clickable."],
  ["class", "string", "-", "Extra class names."],
];

export default function StackTracePage() {
  const [clicked, setClicked] = createSignal("");
  return (
    <PageShell title="Stack Trace" section="AI Elements">
      <div class="stk">
        <p>Stack Trace displays a failed tool call: the error type and message, with a collapsible list of stack frames. Internal frames are hidden by default and can be revealed.</p>
        <h2>Example</h2>
        <StackTrace trace={TRACE} onFrameClick={(f) => setClicked(`${f.file}:${f.line}:${f.col}`)} />
        <Show when={clicked()}><div class="stk__out">Opened {clicked()}</div></Show>

        <h2>Collapsed, all frames</h2>
        <StackTrace trace={TRACE} defaultOpen={false} defaultShowInternal />

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p><code>parseStackTrace(trace)</code> is also exported and returns <code>{"{ type, message, frames }"}</code>.</p>

        <h2>Usage</h2>
        <ul>
          <li>Do use it under a failed tool call so users can inspect the cause.</li>
          <li>Do pass <code>onFrameClick</code> to open source files in an editor or viewer.</li>
          <li>Don't use it for user-facing validation errors; use an error message instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The header is a button with <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Frames are an ordered list; clickable frames are real buttons reachable by Tab.</li>
          <li>The internal frames filter is a labelled checkbox.</li>
        </ul>
      </div>
    </PageShell>
  );
}
