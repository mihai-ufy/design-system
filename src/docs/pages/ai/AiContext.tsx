import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { AiContext, AiContextContent } from "../../../../packages/core/src/components/ai/AiContext";

const props: PropRow[] = [
  ["usedTokens", "number", "-", "Tokens currently in the context window."],
  ["maxTokens", "number", "-", "Size of the model's context window."],
  ["usage", "{ input, output, reasoning, cached }", "-", "Optional per-category token counts shown as rows."],
  ["pricing", "{ input, output }", "-", "USD per million tokens; adds a total cost row."],
  ["modelId", "string", "-", "Model name shown in the footer."],
  ["placement", '"bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end"', '"bottom-start"', "Where the panel opens (AiContext only)."],
];

export default function AiContextPage() {
  const [used, setUsed] = createSignal(42_000);
  const max = 200_000;
  const usage = () => ({ input: Math.round(used() * 0.7), output: Math.round(used() * 0.2), reasoning: Math.round(used() * 0.1), cached: Math.round(used() * 0.4) });
  const pricing = { input: 3, output: 15 };
  return (
    <PageShell title="Context" section="AI Elements" description="Shows how much of the model's context window a conversation uses, with a breakdown on demand.">
      <Example code={`const [used, setUsed] = createSignal(42_000);

<AiContext
  usedTokens={used()}
  maxTokens={200_000}
  usage={{ input: 29_400, output: 8_400, reasoning: 4_200, cached: 16_800 }}
  pricing={{ input: 3, output: 15 }}
  modelId="claude-sonnet-5-5"
/>
<Button size="sm" onClick={() => setUsed((u) => u + 30_000)}>Add 30K tokens</Button>`} minHeight={320} align="center">
        <AiContext usedTokens={used()} maxTokens={max} usage={usage()} pricing={pricing} modelId="claude-sonnet-5-5" />
        <Button size="sm" onClick={() => setUsed((u) => Math.min(max, u + 30_000))}>Add 30K tokens</Button>
        <Button size="sm" variant="secondary" onClick={() => setUsed(8_000)}>Reset</Button>
      </Example>

      <Section title="Usage">
        <Code code={`import { AiContext } from "@neaguio/design-system";

<AiContext usedTokens={42_000} maxTokens={200_000} />`} />
      </Section>

      <Section title="Inline content" description={<><code>AiContextContent</code> renders the panel without the popover trigger.</>}>
        <Example code={`<AiContextContent
  usedTokens={185_000}
  maxTokens={200_000}
  usage={{ input: 140_000, output: 45_000 }}
  modelId="claude-sonnet-5-5"
/>`}>
          <AiContextContent usedTokens={185_000} maxTokens={max} usage={{ input: 140_000, output: 45_000 }} modelId="claude-sonnet-5-5" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A long model id breaks inside the content and the panel gives up its 220px floor, so a 200px host keeps the head, the bar and every row inside.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <AiContextContent usedTokens={185_000} maxTokens={200_000} usage={{ input: 140_000, output: 45_000 }} modelId="claude-sonnet-5-5-2026-01-01-extended-context" />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <AiContextContent usedTokens={185_000} maxTokens={200_000} usage={{ input: 140_000, output: 45_000 }} modelId="claude-sonnet-5-5-2026-01-01-extended-context" />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Place it in a chat header or prompt toolbar so users notice when context is filling up.", "Rely on the ring: it turns warning at 70% and danger at 90%."]}
          dont={["Use it for non-token quotas; use Progress or Gauge instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button labelled with the percentage used; Enter/Space opens the panel and Escape closes it.</li>
          <li>The panel contains a progressbar named "Context window usage".</li>
          <li>Colour is never the only signal: the exact percentage is always text.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<><code>AiContextContent</code> takes the same props except <code>placement</code>.</>}>
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
