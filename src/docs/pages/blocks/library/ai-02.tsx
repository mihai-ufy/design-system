import { createSignal } from "solid-js";
import { ModelSelector, ModelSelectorBar, ReasoningEffortSelector, type ModelOption, type ReasoningEffort } from "../../../../../packages/core/src/components/ai/ModelSelector";
import { PromptInput } from "../../../../../packages/core/src/components/ai/PromptInput";
import { Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Model selector with prompt input", category: "AI", description: "Composer with model and reasoning-effort pickers in the footer.", height: 420 };

const models: ModelOption[] = [
  { id: "atlas-large", name: "Atlas Large", provider: "Atlas", description: "Best for complex work", context: "200K", efforts: ["low", "medium", "high", "max"], badge: "New" },
  { id: "atlas-fast", name: "Atlas Fast", provider: "Atlas", description: "Quick everyday answers", context: "128K", efforts: ["low", "medium"] },
  { id: "nimbus-mini", name: "Nimbus Mini", provider: "Nimbus", description: "Cheapest, no reasoning", context: "32K" },
];

export default function Ai02() {
  const [model, setModel] = createSignal("atlas-large");
  const [effort, setEffort] = createSignal<ReasoningEffort>("medium");
  const [sent, setSent] = createSignal("");
  const current = () => models.find((m) => m.id === model())!;
  return (
    <div style={{ display: "grid", "align-content": "center", gap: "var(--ds-space-4)", height: "100%", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", "box-sizing": "border-box", "max-width": "720px", margin: "0 auto" }}>
      <div style={{ "text-align": "center" }}>
        <h2 style={{ margin: 0, color: "var(--ds-text)" }}>What are you working on?</h2>
        <Text color="muted" style={{ margin: "var(--ds-space-1) 0 0" }}>{sent() ? `Sent to ${current().name}: "${sent()}"` : "Pick a model, then describe your task."}</Text>
      </div>
      <PromptInput placeholder="Describe your task..." onSubmit={(m) => setSent(m.text)}
        tools={
          <ModelSelectorBar>
            <ModelSelector models={models} value={model()} onChange={setModel} />
            {current().efforts && <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={current().efforts} />}
          </ModelSelectorBar>
        } />
    </div>
  );
}
