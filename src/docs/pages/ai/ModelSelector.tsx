import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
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

const modelProps: PropRow[] = [
  ["models", "ModelOption[]", "-", "Models to list: { id, name, provider, description?, context?, efforts?, disabled?, badge? }. Grouped by provider in first-seen order."],
  ["value", "string", "-", "Selected model id (controlled)."],
  ["defaultValue", "string", "first model", "Initial model id when uncontrolled."],
  ["onChange", "(id: string) => void", "-", "Called when a model is chosen."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["aria-label", "string", '"Select model"', "Accessible name of the trigger."],
];

const effortProps: PropRow[] = [
  ["efforts", "ReasoningEffort[]", "all four", "Efforts offered; the trigger disables when empty."],
  ["value", "ReasoningEffort", "-", 'Selected effort (controlled): "low" | "medium" | "high" | "max".'],
  ["defaultValue", "ReasoningEffort", '"medium"', "Initial effort when uncontrolled."],
  ["onChange", "(effort: ReasoningEffort) => void", "-", "Called when an effort is chosen."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["aria-label", "string", '"Reasoning effort"', "Accessible name of the trigger."],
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
        <Code code={`import { ModelSelector } from "@mihai-ufy/design-system";

const models = [
  {
    id: "sonnet",
    name: "Sonnet",
    provider: "Anthropic",
    description: "Fast and balanced",
    context: "200K",
  },
  …
];

<ModelSelector models={models} defaultValue="sonnet" onChange={setModel} />`} />
      </Section>

      <Section title="Model menu only" description={<>Use <code>ModelSelector</code> on its own, or <code>disabled</code>.</>}>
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
        <SubSection title="ModelSelector"><PropsTable rows={modelProps} /></SubSection>
        <SubSection title="ReasoningEffortSelector"><PropsTable rows={effortProps} /></SubSection>
        <SubSection title="ModelSelectorBar" description={<>Groups the two menus (<code>role="group"</code>, labelled "Model settings"). Takes only <code>children</code>.</>} />
      </Section>
    </PageShell>
  );
}
