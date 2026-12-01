import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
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

const props: PropRow[] = [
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
    <PageShell title="Model Selector" section="AI Elements" description="Two menus for choosing a model and its reasoning effort; the effort menu follows what the selected model supports.">
      <Example minHeight={360} class="msel__row" code={`<ModelSelectorBar>
  <ModelSelector models={models} value={model()} onChange={pick} />
  <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={efforts()} />
</ModelSelectorBar>`}>
        <ModelSelectorBar>
          <ModelSelector models={models} value={model()} onChange={pick} />
          <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={efforts()} />
        </ModelSelectorBar>
        <span class="msel__out">Using <code>{model()}</code> at <code>{effort()}</code> effort</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { ModelSelector } from "design-system";

const models = [
  { id: "sonnet", name: "Sonnet", provider: "Anthropic", description: "Fast and balanced", context: "200K" },
  …
];

<ModelSelector models={models} defaultValue="sonnet" onChange={(id) => setModel(id)} />`} />
      </Section>

      <Section title="Model menu only" description="Use ModelSelector on its own, or disabled.">
        <Example minHeight={260} code={`<ModelSelector models={models.slice(0, 3)} defaultValue="opus" />
<ModelSelector models={models} disabled />`}>
          <ModelSelector models={models.slice(0, 3)} defaultValue="opus" />
          <ModelSelector models={models} disabled />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Pass <code>efforts</code> from the selected model so unsupported levels are never offered.</>, "Reset the effort when the new model does not support the current one."]}
          dont={["Use it for long lists that need search; use a Combobox instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Built on Kobalte DropdownMenu radio items: arrow keys move, Enter or Space selects, Escape closes.</li>
          <li>Typeahead jumps to matching names; focus returns to the trigger on close.</li>
          <li>The selected item is exposed with <code>aria-checked</code>; disabled models are skipped.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
