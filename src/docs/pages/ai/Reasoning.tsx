import { createSignal, onCleanup, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Reasoning } from "../../../components/ai/Reasoning";
import { Button } from "../../../components/Button";
import "./Reasoning.css";

const props: PropRow[] = [
  ["streaming", "boolean", "false", "True while the model is thinking. Opens the panel and shows a spinner and shimmer."],
  ["duration", "number", "measured", "Seconds spent thinking. If omitted, measured from the streaming flag; when neither is known (a replayed log) the label is \"Reasoning\"."],
  ["open / defaultOpen", "boolean", "-", "Controlled or initial open state. Defaults to open when streaming."],
  ["autoClose", "boolean", "true", "Collapse about a second after streaming finishes."],
  ["label", "JSX.Element", "-", "Replace the trigger label."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the panel opens or closes."],
  ["children", "JSX.Element", "-", "The reasoning text."],
  ["class", "string", "-", "Extra class names."],
];

const THOUGHT = "The user wants to know why the build fails only in CI.\n\nLocal Node is 22, CI pins 18. The failing import uses a top-level await, which Node 18 handles in ESM only.\n\nCheck the package type field: it is missing, so the file is treated as CommonJS in CI.\n\nBest fix: set \"type\": \"module\" and align the Node version in the workflow.";

export default function ReasoningPage() {
  const [streaming, setStreaming] = createSignal(false);
  // Start with a finished thought so the demo is not empty; "Run again" replays the stream.
  const [text, setText] = createSignal(THOUGHT);
  const [done, setDone] = createSignal(true);
  const [ran, setRan] = createSignal(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => clearInterval(timer));

  const run = () => {
    clearInterval(timer);
    setText(""); setDone(false); setRan(true); setStreaming(true);
    let i = 0;
    timer = setInterval(() => {
      i = Math.min(THOUGHT.length, i + 4);
      setText(THOUGHT.slice(0, i));
      if (i >= THOUGHT.length) { clearInterval(timer); setStreaming(false); setDone(true); }
    }, 60);
  };

  return (
    <PageShell
      title="Reasoning"
      section="AI Elements"
      description={'Streams the agent\'s thinking as it happens, then collapses to a "Thought for N seconds" summary you can reopen.'}
    >
      <Example
        layout="column"
        align="stretch"
        minHeight={300}
        class="rsn__demo"
        code={`<Reasoning streaming={streaming()}>{text()}</Reasoning>`}
      >
        <div class="rsn__row"><Button size="sm" variant="secondary" onClick={run} disabled={streaming()}>{streaming() ? "Thinking..." : "Run again"}</Button></div>
        <Reasoning streaming={streaming()} duration={ran() ? undefined : 6}>{text()}</Reasoning>
        <Show when={done()}>
          <p class="rsn__answer">Add <code>"type": "module"</code> to package.json and pin Node 22 in your workflow.</p>
        </Show>
      </Example>

      <Section title="Usage">
        <Code code={`import { Reasoning } from "@neaguio/design-system";

<Reasoning streaming={isThinking()}>{thoughts()}</Reasoning>`} />
      </Section>

      <Section title="Static" description={<>Pass <code>duration</code> for a finished thought; <code>defaultOpen</code> shows it expanded.</>}>
        <Example
          layout="column"
          align="stretch"
          class="rsn__demo"
          code={`<Reasoning duration={12} defaultOpen>Compared three caching strategies…</Reasoning>
<Reasoning duration={4}>Hidden until expanded.</Reasoning>`}
        >
          <Reasoning duration={12} defaultOpen>{"Compared three caching strategies and picked stale-while-revalidate for its simplicity."}</Reasoning>
          <Reasoning duration={4}>{"Hidden until expanded."}</Reasoning>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Place it above the assistant's answer within the same message.",
            <>Pass <code>streaming</code> so it opens and auto-closes on its own.</>,
          ]}
          dont={["Put the final answer inside it; keep it for intermediate thinking."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>The spinner exposes a status role labelled "Thinking".</li>
          <li>Shimmer and expand animations are disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
