import { createSignal, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { StackTrace } from "../../../../packages/core/src/components/ai/StackTrace";
import "./StackTrace.css";

const TRACE = `TypeError: Cannot read properties of undefined (reading 'id')
    at resolveCustomer (/app/src/tools/billing.ts:42:18)
    at runTool (/app/src/agent/runner.ts:118:24)
    at async Agent.step (/app/src/agent/agent.ts:77:9)
    at processTicksAndRejections (node:internal/process/task_queues:95:5)
    at Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)
    at next (/app/node_modules/express/lib/router/route.js:149:13)`;

const props: PropRow[] = [
  ["trace", "string", "-", "Raw V8-style stack trace text. A non-string reads as no trace."],
  ["defaultOpen", "boolean", "true", "Whether the frame list starts expanded. Only `true` opens it; any other value starts collapsed."],
  ["defaultShowInternal", "boolean", "false", "Show internal frames (node_modules, node:, internal/ and frames without a location) initially. Only `true` shows them."],
  ["onFrameClick", "(frame: StackFrame) => void", "-", "Makes frames with a location clickable; without it they are disabled buttons."],
  ["aria-label", "string", '"Stack trace"', "Accessible name of the group. A blank name reads as \"Stack trace\"."],
  ["class", "string", "-", "Extra class names. Other HTML attributes pass through to the root."],
];

export default function StackTracePage() {
  const [clicked, setClicked] = createSignal("");
  return (
    <PageShell
      title="Stack Trace"
      section="AI Elements"
      description="Displays a failed tool call: the error type and message, with a collapsible list of stack frames."
    >
      <Example
        layout="column"
        align="stretch"
        class="stk__demo"
        code={`<StackTrace trace={trace} onFrameClick={(f) => open(f.file, f.line)} />`}
      >
        <StackTrace trace={TRACE} onFrameClick={(f) => setClicked(`${f.file}:${f.line}:${f.col}`)} />
        <Show when={clicked()}><div class="stk__out">Opened {clicked()}</div></Show>
      </Example>

      <Section title="Usage">
        <Code code={`import { StackTrace } from "@neaguio/design-system";

<StackTrace trace={error.stack ?? String(error)} />`} />
      </Section>

      <Section title="Collapsed, all frames" description={<>Internal frames (<code>node_modules</code>, <code>node:</code>, frames without a location) are hidden behind a checkbox; <code>defaultShowInternal</code> starts with them shown.</>}>
        <Example align="stretch" class="stk__demo" code={`<StackTrace trace={trace} defaultOpen={false} defaultShowInternal />`}>
          <StackTrace trace={TRACE} defaultOpen={false} defaultShowInternal />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Use it under a failed tool call so users can inspect the cause.",
            <>Pass <code>onFrameClick</code> to open source files in an editor or viewer.</>,
          ]}
          dont={["Use it for user-facing validation errors; use an error message instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The header is a button with <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Frames are an ordered list; clickable frames are real buttons reachable by Tab.</li>
          <li>The internal frames filter is a labelled checkbox.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<><code>parseStackTrace(trace)</code> is also exported and returns <code>{"{ type, message, frames }"}</code>.</>}>
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
