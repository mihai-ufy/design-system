import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import { AiContext, AiContextContent } from "../../../components/ai/AiContext";
import "./AiContext.css";

const props = [
  ["usedTokens", "number", "-", "Tokens currently in the context window."],
  ["maxTokens", "number", "-", "Size of the model's context window."],
  ["usage", "{ input, output, reasoning, cached }", "-", "Optional per-category token counts shown as rows."],
  ["pricing", "{ input, output }", "-", "USD per million tokens; adds a total cost row."],
  ["modelId", "string", "-", "Model name shown in the footer."],
  ["placement", "Popover placement", '"bottom-start"', "Where the panel opens."],
];

export default function AiContextPage() {
  const [used, setUsed] = createSignal(42_000);
  const max = 200_000;
  const usage = () => ({ input: Math.round(used() * 0.7), output: Math.round(used() * 0.2), reasoning: Math.round(used() * 0.1), cached: Math.round(used() * 0.4) });
  const pricing = { input: 3, output: 15 };
  return (
    <PageShell title="Context" section="AI Elements">
      <div class="aictx-page">
        <p>Context shows how much of the model's context window a conversation uses, with a breakdown on demand.</p>
        <h2>Examples</h2>
        <div class="aictx-page__row">
          <AiContext usedTokens={used()} maxTokens={max} usage={usage()} pricing={pricing} modelId="claude-sonnet-5-5" />
          <Button size="sm" onClick={() => setUsed((u) => Math.min(max, u + 30_000))}>Add 30K tokens</Button>
          <Button size="sm" variant="secondary" onClick={() => setUsed(8_000)}>Reset</Button>
        </div>

        <h2>Inline content</h2>
        <div class="aictx-page__row">
          <AiContextContent usedTokens={185_000} maxTokens={max} usage={{ input: 140_000, output: 45_000 }} modelId="near limit" />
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
          <li>Do place it in a chat header or prompt toolbar so users notice when context is filling up.</li>
          <li>The ring turns warning at 70% and danger at 90%.</li>
          <li>Don't use it for non-token quotas; use Progress or Gauge instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger is a button labelled with the percentage used; Enter/Space opens the panel and Escape closes it.</li>
          <li>The panel contains a progressbar named "Context window usage".</li>
          <li>Colour is never the only signal: the exact percentage is always text.</li>
        </ul>
      </div>
    </PageShell>
  );
}
