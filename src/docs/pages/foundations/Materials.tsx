import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import "./Materials.css";

const materials = [
  { name: "small", radius: "--ds-radius-sm", use: "Subtle separation: inputs, tags, inline surfaces that sit on the page." },
  { name: "medium", radius: "--ds-radius-md", use: "Cards and panels that group related content." },
  { name: "large", radius: "--ds-radius-lg", use: "Raised, prominent containers such as feature cards." },
  { name: "tooltip", radius: "--ds-radius-md", use: "Short-lived hints that float just above the trigger." },
  { name: "menu", radius: "--ds-radius-lg", use: "Dropdowns, popovers and command lists anchored to a control." },
  { name: "modal", radius: "--ds-radius-lg", use: "Dialogs that interrupt the flow and demand attention." },
  { name: "fullscreen", radius: "--ds-radius-lg", use: "Top-most overlays that cover most of the viewport." },
];

export default function MaterialsPage() {
  return (
    <PageShell
      title="Materials"
      section="Foundations"
      description="Materials describe how a surface looks and how high it sits: each pairs a border ring, a shadow and a corner radius so elevation reads consistently in light and dark."
    >
      <Section title="Surface levels" description="Ordered from flush with the page to floating furthest above it.">
        <Example
          align="stretch"
          class="mat-grid"
          label="Surface levels"
          lang="css"
          code={`.card {
  background: var(--ds-material-base);
  box-shadow: var(--ds-material-medium);
  border-radius: var(--ds-radius-md);
}`}
        >
          <For each={materials}>
            {(m) => (
              <div class="mat-card" style={{ "box-shadow": `var(--ds-material-${m.name})`, "border-radius": `var(${m.radius})` }}>
                <strong>{m.name}</strong>
                <code>--ds-material-{m.name}</code>
              </div>
            )}
          </For>
        </Example>
      </Section>

      <Section title="Tokens">
        <DocTable wrap columns={["Token", "Radius", "Use for"]}>
          <For each={materials}>
            {(m) => (
              <tr>
                <td><code>--ds-material-{m.name}</code></td>
                <td><code>var({m.radius})</code></td>
                <td>{m.use}</td>
              </tr>
            )}
          </For>
        </DocTable>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Pick the lowest level that still separates the surface from what is behind it.</li>
          <li>Apply the shadow token as <code>box-shadow</code> and pair it with the matching radius.</li>
          <li>Keep floating layers (tooltip, menu, modal) above in-page ones; never nest a higher level inside a lower one.</li>
          <li>Use <code>--ds-material-base</code> as the fill so surfaces follow the active theme.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
