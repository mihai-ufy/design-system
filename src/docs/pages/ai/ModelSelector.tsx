import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { ModelSelector, ModelSelectorBar, ReasoningEffortSelector, type ModelOption, type ReasoningEffort } from "../../../../packages/core/src/components/ai/ModelSelector";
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
  ["models", "ModelOption[]", "-", "Required. Models to list, grouped by provider in first-seen order. Entries without a usable id, name or provider draw nothing (duplicates keep their first); a non-array reads as no models."],
  ["value", "string", "-", 'Selected model id (controlled). An id that matches no model leaves the trigger reading "Select model".'],
  ["defaultValue", "string", "first model's id", "Initial model id when uncontrolled; the default is taken at mount, even from a disabled model. A blank one reads as the first model."],
  ["onChange", "(id: string) => void", "-", "Called with the chosen id, also when it is already selected."],
  ["disabled", "boolean", "false", "Disables the trigger. Only boolean `true` counts."],
  ["aria-label", "string", '"Select model"', "Names the trigger, in place of its text, and the menu. A blank one reads as the default."],
  ["model.id / name / provider", "string", "-", "Required. The value; the name on the trigger and item; the group heading, whose first character fills the trigger's round badge."],
  ["model.description / context / badge", "string", "-", "Second line of the item; a label at its end such as \"200K\"; a Badge after the name. Blank ones draw nothing."],
  ["model.disabled", "boolean", "false", "Dimmed, skipped by the arrow keys and can't be chosen."],
  ["model.efforts", "ReasoningEffort[]", "-", "Not read by ModelSelector: pass it to ReasoningEffortSelector (an empty array disables that menu)."],
];

const effortProps: PropRow[] = [
  ["efforts", "ReasoningEffort[]", "all four", "Efforts offered, in this order, each with a fixed hint; an empty array disables the trigger. Unknown entries drop, duplicates keep their first, and a non-array reads as all four."],
  ["value", "ReasoningEffort", "-", 'Selected effort (controlled): "low" | "medium" | "high" | "max". It stays on the trigger when efforts no longer include it, with no item checked. An unknown effort reads as the default.'],
  ["defaultValue", "ReasoningEffort", '"medium"', "Initial effort when uncontrolled."],
  ["onChange", "(effort: ReasoningEffort) => void", "-", "Called with the chosen effort, also when it is already selected."],
  ["disabled", "boolean", "false", "Disables the trigger. Only boolean `true` counts."],
  ["aria-label", "string", '"Reasoning effort"', "Names the trigger, in place of its text, and the menu."],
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
      <Example minHeight={360} class="msel__row" code={`const models: ModelOption[] = [
  { id: "opus", name: "Opus", provider: "Anthropic", description: "Most capable, complex work", context: "1M", efforts: ["low", "medium", "high", "max"], badge: "New" },
  …
];
const [model, setModel] = createSignal("sonnet");
const [effort, setEffort] = createSignal<ReasoningEffort>("medium");
const efforts = () => models.find((m) => m.id === model())?.efforts ?? [];
// A model that doesn't support the current effort switches to its highest one.
const pick = (id: string) => {
  setModel(id);
  const list = models.find((m) => m.id === id)?.efforts ?? [];
  if (list.length && !list.includes(effort())) setEffort(list[list.length - 1]);
};

<ModelSelectorBar>
  <ModelSelector models={models} value={model()} onChange={pick} />
  <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={efforts()} />
</ModelSelectorBar>
<span>Using <code>{model()}</code> at <code>{effort()}</code> effort</span>`}>
        <ModelSelectorBar>
          <ModelSelector models={models} value={model()} onChange={pick} />
          <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={efforts()} />
        </ModelSelectorBar>
        <span class="msel__out">Using <code>{model()}</code> at <code>{effort()}</code> effort</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { ModelSelector } from "@neaguio/design-system";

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

      <Section title="Narrow hosts" description="A long model name ellipsizes on the trigger and breaks inside the menu instead of spilling past the host; the panel caps at 360px and at the viewport.">
        <Example minHeight={260} code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <ModelSelector models={[{ id: "ultra", name: "Supercalifragilisticexpialidocious-Model", provider: "Anthropic", description: "A very long unbreakable description for the menu item", context: "200K" }]} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <ModelSelector models={[{ id: "ultra", name: "Supercalifragilisticexpialidocious-Model", provider: "Anthropic", description: "A very long unbreakable description for the menu item", context: "200K" }]} />
          </div>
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
          <li>Each trigger is a button with <code>aria-haspopup</code> and <code>aria-expanded</code>, named by <code>aria-label</code> in place of its text, so the selected model or effort isn't part of its name; the menu is named by the trigger.</li>
          <li>Enter, Space or ArrowDown open the menu on the first item, ArrowUp on the last; the arrows move (wrapping), Home and End jump, typing jumps to a matching name, Enter or Space chooses and the menu stays open; Escape closes it and focus returns to the trigger.</li>
          <li>Items are <code>menuitemradio</code> with <code>aria-checked</code>; disabled models have <code>aria-disabled</code>, are skipped by the arrows and can't be chosen.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="ModelSelector"><PropsTable rows={modelProps} /></SubSection>
        <SubSection title="ReasoningEffortSelector"><PropsTable rows={effortProps} /></SubSection>
        <SubSection title="ModelSelectorBar" description={<>Lays the two menus out in a wrapping row, a <code>role="group"</code> named "Model settings". Takes only <code>children</code>.</>} />
      </Section>
    </PageShell>
  );
}
