import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ModelSelector, ModelSelectorBar, ReasoningEffortSelector, type ModelOption, type ReasoningEffort } from "../../../components/ai/ModelSelector";
import "./ModelSelector.css";

const models: ModelOption[] = [
  { id: "opus", name: "Opus", provider: "Anthropic", description: "Most capable, complex work", context: "1M", efforts: ["low", "medium", "high", "max"], badge: "New" },
  { id: "sonnet", name: "Sonnet", provider: "Anthropic", description: "Fast and balanced", context: "200K", efforts: ["low", "medium", "high"] },
  { id: "haiku", name: "Haiku", provider: "Anthropic", description: "Lightweight, low latency", context: "200K", efforts: ["low", "medium"] },
  { id: "gpt-5", name: "GPT-5", provider: "OpenAI", description: "General purpose reasoning", context: "400K", efforts: ["low", "medium", "high"] },
  { id: "gpt-5-mini", name: "GPT-5 mini", provider: "OpenAI", description: "Cheap and quick", context: "400K", efforts: ["low", "medium"] },
  { id: "legacy", name: "Legacy 4", provider: "OpenAI", description: "Deprecated", context: "128K", disabled: true },
];

const props = [
  ["models", "ModelOption[]", "-", "Models to list; grouped by provider in first-seen order."],
  ["value / defaultValue", "string", "first model", "Selected model id (controlled / uncontrolled)."],
  ["onChange", "(id: string) => void", "-", "Called when a model is chosen."],
  ["efforts (effort menu)", "ReasoningEffort[]", "all four", "Efforts offered by ReasoningEffortSelector; the trigger disables when empty."],
  ["value / onChange (effort menu)", "ReasoningEffort", "medium", "Selected effort: low, medium, high or max."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["aria-label", "string", "Select model", "Accessible name of the trigger."],
];

export default function ModelSelectorPage() {
  const [model, setModel] = createSignal("sonnet");
  const [effort, setEffort] = createSignal<ReasoningEffort>("medium");
  const efforts = () => models.find((m) => m.id === model())?.efforts ?? [];
  const pick = (id: string) => {
    setModel(id);
    const list = models.find((m) => m.id === id)?.efforts ?? [];
    if (list.length && !list.includes(effort())) setEffort(list[list.length - 1]);
  };
  return (
    <PageShell title="Model Selector" section="AI Elements">
      <div class="msel">
        <p>Two menus for choosing a model and its reasoning effort. The effort menu follows what the selected model supports.</p>
        <h2>Example</h2>
        <div class="msel__row">
          <ModelSelectorBar>
            <ModelSelector models={models} value={model()} onChange={pick} />
            <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={efforts()} />
          </ModelSelectorBar>
          <span class="msel__out">Using <code>{model()}</code> at <code>{effort()}</code> effort</span>
        </div>

        <h2>Model menu only</h2>
        <div class="msel__row">
          <ModelSelector models={models.slice(0, 3)} defaultValue="opus" />
          <ModelSelector models={models} disabled />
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
          <li>Do pass <code>efforts</code> from the selected model so unsupported levels are never offered.</li>
          <li>Do reset the effort when the new model does not support the current one.</li>
          <li>Don't use it for long lists that need search; use a Combobox instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Built on Kobalte DropdownMenu radio items: arrow keys move, Enter or Space selects, Escape closes.</li>
          <li>Typeahead jumps to matching names; focus returns to the trigger on close.</li>
          <li>The selected item is exposed with <code>aria-checked</code>; disabled models are skipped.</li>
        </ul>
      </div>
    </PageShell>
  );
}
