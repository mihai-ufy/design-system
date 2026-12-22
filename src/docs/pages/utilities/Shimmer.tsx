import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, Section } from "../../kit";
import "../../../../packages/core/src/theme/shimmer.css";
import "./Shimmer.css";

const rows = [
  [".ds-shimmer", "class", "-", "Applies the moving highlight sweep to text."],
  ["--ds-shimmer-duration", "variable", "1.8s", "Time for one sweep."],
  ["--ds-shimmer-base", "variable", "var(--ds-text-secondary)", "Resting text colour."],
  ["--ds-shimmer-highlight", "variable", "var(--ds-text)", "Colour of the moving highlight."],
];

export default function ShimmerPage() {
  return (
    <PageShell
      title="Shimmer"
      section="Utilities"
      description="A CSS utility that sweeps a highlight across text to signal that something is loading or in progress."
    >
      <Example code={`<span class="ds-shimmer">Thinking...</span>`}>
        <span class="ds-shimmer shm__demo">Thinking...</span>
      </Example>

      <Section title="Usage">
        <Code lang="tsx" code={`// Not in the default bundle: import it once next to your app entry.
import "./theme/shimmer.css";

<span class="ds-shimmer">Thinking...</span>`} />
        <p>Import <code>packages/core/src/theme/shimmer.css</code> once, then add <code>ds-shimmer</code> to an inline text element. Override the variables on the element or any ancestor to tune speed and colour.</p>
      </Section>

      <Section title="Custom duration" description={<>Set <code>--ds-shimmer-duration</code> to speed up or slow down the sweep.</>}>
        <Example code={`<span class="ds-shimmer" style="--ds-shimmer-duration: 0.9s">Generating response...</span>`}>
          <span class="ds-shimmer shm__demo shm__demo--fast">Generating response...</span>
        </Example>
      </Section>

      <Section title="Custom colours" description={<>Set <code>--ds-shimmer-base</code> and <code>--ds-shimmer-highlight</code>.</>}>
        <Example code={`<span class="ds-shimmer" style="--ds-shimmer-base: var(--ds-text-muted); --ds-shimmer-highlight: var(--ds-focus)">Searching the web...</span>`}>
          <span class="ds-shimmer shm__demo shm__demo--accent">Searching the web...</span>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it on short status text such as \"Thinking...\".", "Remove the class once loading finishes."]}
          dont={["Leave it on static text.", "Apply it to long paragraphs or interactive controls."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Under <code>prefers-reduced-motion: reduce</code> the animation stops and the text uses the base colour.</li>
          <li>Text is made transparent to show the gradient, so keep base and highlight colours at sufficient contrast.</li>
          <li>The effect is visual only; announce status changes with <code>aria-busy</code> or a live region.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Classes and variables.">
        <DocTable columns={["Name", "Kind", "Default", "Description"]} wrap>
          <For each={rows}>{(r) => (
            <tr><td><code>{r[0]}</code></td><td>{r[1]}</td><td><code>{r[2]}</code></td><td>{r[3]}</td></tr>
          )}</For>
        </DocTable>
      </Section>
    </PageShell>
  );
}
