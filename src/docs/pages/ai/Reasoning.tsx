import { createSignal, For, onCleanup, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Reasoning } from "../../../components/ai/Reasoning";
import { Button } from "../../../components/Button";
import "./Reasoning.css";

const props = [
  ["streaming", "boolean", "false", "True while the model is thinking. Opens the panel and shows a spinner and shimmer."],
  ["duration", "number", "measured", "Seconds spent thinking. If omitted, measured from the streaming flag."],
  ["open / defaultOpen", "boolean", "-", "Controlled or initial open state. Defaults to open when streaming."],
  ["autoClose", "boolean", "true", "Collapse about a second after streaming finishes."],
  ["label", "JSX.Element", "-", "Replace the trigger label."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the panel opens or closes."],
  ["children", "JSX.Element", "-", "The reasoning text."],
];

const THOUGHT = "The user wants to know why the build fails only in CI.\n\nLocal Node is 22, CI pins 18. The failing import uses a top-level await, which Node 18 handles in ESM only.\n\nCheck the package type field: it is missing, so the file is treated as CommonJS in CI.\n\nBest fix: set \"type\": \"module\" and align the Node version in the workflow.";

export default function ReasoningPage() {
  const [streaming, setStreaming] = createSignal(false);
  const [text, setText] = createSignal("");
  const [done, setDone] = createSignal(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => clearInterval(timer));

  const run = () => {
    clearInterval(timer);
    setText(""); setDone(false); setStreaming(true);
    let i = 0;
    timer = setInterval(() => {
      i = Math.min(THOUGHT.length, i + 4);
      setText(THOUGHT.slice(0, i));
      if (i >= THOUGHT.length) { clearInterval(timer); setStreaming(false); setDone(true); }
    }, 60);
  };

  return (
    <PageShell title="Reasoning" section="AI Elements">
      <div class="rsn">
        <p>Reasoning streams the agent's thinking as it happens. It opens while the model is thinking, then collapses to a "Thought for N seconds" summary you can reopen.</p>

        <h2>Live example</h2>
        <div class="rsn__demo">
          <div class="rsn__row"><Button size="sm" onClick={run} disabled={streaming()}>{done() ? "Run again" : "Start thinking"}</Button></div>
          <Show when={streaming() || done()}>
            <Reasoning streaming={streaming()}>{text()}</Reasoning>
          </Show>
          <Show when={done()}>
            <p class="rsn__answer">Add <code>"type": "module"</code> to package.json and pin Node 22 in your workflow.</p>
          </Show>
        </div>

        <h2>Static</h2>
        <div class="rsn__demo">
          <Reasoning duration={12} defaultOpen>{"Compared three caching strategies and picked stale-while-revalidate for its simplicity."}</Reasoning>
          <Reasoning duration={4}>{"Hidden until expanded."}</Reasoning>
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
          <li>Do place it above the assistant's answer within the same message.</li>
          <li>Do pass <code>streaming</code> so it opens and auto-closes on its own.</li>
          <li>Don't put the final answer inside it; keep it for intermediate thinking.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>; Enter and Space toggle it.</li>
          <li>The spinner exposes a status role labelled "Thinking".</li>
          <li>Shimmer and expand animations are disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
