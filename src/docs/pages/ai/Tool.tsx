import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, type ToolState } from "../../../components/ai/Tool";
import { Button } from "../../../components/Button";
import "./Tool.css";

const props: PropRow[] = [
  ["Tool: open / defaultOpen", "boolean", "false", "Controlled or initial expanded state."],
  ["Tool: onOpenChange", "(open: boolean) => void", "-", "Called when the call is expanded or collapsed."],
  ["Tool: children / class", "JSX.Element / string", "-", "Tool content (ToolHeader, ToolContent) / extra class names."],
  ["ToolHeader: name", "string", "-", "Tool identifier shown in monospace."],
  ["ToolHeader: detail", "string", "-", "What the call does (command, file path), shown after the name in monospace and truncated; the full text is its tooltip."],
  ["ToolHeader: state", "ToolState", "-", "input-streaming, input-available, approval-requested, output-available, output-error, output-denied or interrupted (never got a result; no spinner)."],
  ["ToolHeader: duration", "string", "-", "Optional elapsed time label."],
  ["ToolInput: input", "unknown", "-", "Parameters, pretty-printed as JSON."],
  ["ToolOutput: output", "unknown", "-", "Result; strings are shown as-is, other values pretty-printed as JSON."],
  ["ToolOutput: language", "string", "json / text", "Label above the result. Defaults to text for strings and json for other values."],
  ["ToolOutput: errorText", "string", "-", "Error message, announced with role=alert. Takes precedence over output."],
];

const input = { query: "solidjs 2.0 release notes", max_results: 3 };
const results = { results: [
  { title: "Solid 2.0 announcement", url: "https://solidjs.com/blog/2-0" },
  { title: "Migrating to Solid 2.0", url: "https://docs.solidjs.com/migrate" },
] };
const states: ToolState[] = ["input-streaming", "input-available", "approval-requested", "output-available", "output-error", "output-denied", "interrupted"];

export default function ToolPage() {
  const [state, setState] = createSignal<ToolState>("output-available");
  return (
    <PageShell
      title="Tool"
      section="AI Elements"
      description="Shows a single tool call from input to output: a collapsible card with the tool name, a status badge, the parameters and the result or error."
    >
      <Example
        layout="column"
        align="stretch"
        minHeight={300}
        class="tlp__demo"
        code={`<Tool defaultOpen>
  <ToolHeader name="web_search" state="output-available" duration="1.2s" />
  <ToolContent>
    <ToolInput input={{ query: "solidjs 2.0 release notes", max_results: 3 }} />
    <ToolOutput output={{ results: [{ title: "Solid 2.0 announcement", url: "…" }, …] }} />
  </ToolContent>
</Tool>`}
      >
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
      </Example>

      <Section title="Usage">
        <Code code={`import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from "@neaguio/design-system";

<Tool>
  <ToolHeader name="read_file" state="output-available" />
  <ToolContent>
    <ToolInput input={{ path: "src/index.ts" }} />
    <ToolOutput output="…" />
  </ToolContent>
</Tool>`} />
      </Section>

      <Section title="Collapsed" description="Calls are collapsed by default; the header shows the name, what the call does (detail), the state and the duration.">
        <Example
          align="stretch"
          class="tlp__demo"
          code={`<Tool>
  <ToolHeader name="read_file" detail="src/index.ts" state="output-available" duration="48ms" />
  <ToolContent>
    <ToolInput input={{ path: "src/index.ts" }} />
    <ToolOutput output={"export * from './components';"} language="ts" />
  </ToolContent>
</Tool>`}
        >
          <Tool>
            <ToolHeader name="read_file" detail="src/index.ts" state="output-available" duration="48ms" />
            <ToolContent>
              <ToolInput input={{ path: "src/index.ts" }} />
              <ToolOutput output={"export * from './components';"} language="ts" />
            </ToolContent>
          </Tool>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            <>Compose <code>Tool</code>, <code>ToolHeader</code>, <code>ToolContent</code>, <code>ToolInput</code> and <code>ToolOutput</code>.</>,
            "Open failed calls by default so the error is visible; keep successful ones collapsed in long transcripts.",
            <>Mark calls that never got a result (interrupted or replayed sessions) as <code>interrupted</code>, not <code>input-available</code>, which spins forever.</>,
          ]}
          dont={["Put secrets in the parameters; they are rendered verbatim."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The header is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>Status is conveyed by text in the badge, never colour alone; the running spinner has an accessible label.</li>
          <li>Errors use <code>role="alert"</code>. Animation is disabled for reduced-motion users.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
